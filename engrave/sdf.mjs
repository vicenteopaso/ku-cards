// Shapes as signed distance functions: negative inside, positive outside.
// Each returns a function of (x, y, z). y points up and z points at the viewer.

const { abs, hypot, max, min, sqrt, atan2, sin, cos, PI } = Math;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const sphere = (cx, cy, cz, r) => (x, y, z) => hypot(x - cx, y - cy, z - cz) - r;

/** Not an exact distance, but close enough to march through safely. */
export const ellipsoid = (cx, cy, cz, a, b, c) => {
  const k = min(a, b, c);
  return (x, y, z) => (hypot((x - cx) / a, (y - cy) / b, (z - cz) / c) - 1) * k;
};

export const box = (cx, cy, cz, hx, hy, hz, r = 0.01) => (x, y, z) => {
  const qx = abs(x - cx) - hx + r;
  const qy = abs(y - cy) - hy + r;
  const qz = abs(z - cz) - hz + r;
  const ox = max(qx, 0);
  const oy = max(qy, 0);
  const oz = max(qz, 0);
  return sqrt(ox * ox + oy * oy + oz * oz) + min(max(qx, qy, qz), 0) - r;
};

export const capsule = (ax, ay, az, bx, by, bz, ra, rb = ra) => {
  const [dx, dy, dz] = [bx - ax, by - ay, bz - az];
  const l2 = dx * dx + dy * dy + dz * dz;
  return (x, y, z) => {
    const t = clamp(((x - ax) * dx + (y - ay) * dy + (z - az) * dz) / l2, 0, 1);
    return hypot(x - ax - t * dx, y - ay - t * dy, z - az - t * dz) - mix(ra, rb, t);
  };
};

/** Cylinder with rounded ends from a to b. */
export const rod = (a, b, r, round = 0.012) => {
  const [ax, ay, az] = a;
  const [dx, dy, dz] = [b[0] - ax, b[1] - ay, b[2] - az];
  const len = hypot(dx, dy, dz);
  const [nx, ny, nz] = [dx / len, dy / len, dz / len];
  return (x, y, z) => {
    const px = x - ax;
    const py = y - ay;
    const pz = z - az;
    const t = px * nx + py * ny + pz * nz;
    const q = hypot(px - t * nx, py - t * ny, pz - t * nz) - r + round;
    const h = abs(t - len / 2) - len / 2 + round;
    return hypot(max(q, 0), max(h, 0)) + min(max(q, h), 0) - round;
  };
};

/** Ring lying in the plane whose normal is the given axis. */
export const torus = (cx, cy, cz, R, r, axis = "z") => {
  if (axis === "z") return (x, y, z) => hypot(hypot(x - cx, y - cy) - R, z - cz) - r;
  if (axis === "y") return (x, y, z) => hypot(hypot(x - cx, z - cz) - R, y - cy) - r;
  return (x, y, z) => hypot(hypot(y - cy, z - cz) - R, x - cx) - r;
};

export const union = (...f) => (x, y, z) => {
  let d = Infinity;
  for (const g of f) d = min(d, g(x, y, z));
  return d;
};

export const blend = (k, ...f) => (x, y, z) => {
  let d = f[0](x, y, z);
  for (let i = 1; i < f.length; i += 1) {
    const e = f[i](x, y, z);
    const h = max(k - abs(d - e), 0) / k;
    d = min(d, e) - (h * h * k) / 4;
  }
  return d;
};

export const cut = (f, g) => (x, y, z) => max(f(x, y, z), -g(x, y, z));

const matrix = ({ at = [0, 0, 0], turn = [0, 0, 0], scale = 1 }) => {
  const [ax, ay, az] = turn.map((t) => (t * PI) / 180);
  const [cx, sx, cy, sy, cz, sz] = [cos(ax), sin(ax), cos(ay), sin(ay), cos(az), sin(az)];
  const back = (x, y, z) => {
    const a = cy * x - sy * z;
    const c = sy * x + cy * z;
    const b = cx * y + sx * c;
    return [(cz * a + sz * b) / scale, (-sz * a + cz * b) / scale, (-sx * y + cx * c) / scale];
  };
  const [e, f, g] = [back(1, 0, 0), back(0, 1, 0), back(0, 0, 1)];
  return { e, f, g, at, scale };
};

/** Moves and turns a shape. Angles in degrees, turned about z, then x, then y. */
export const place = (shape, move) => {
  const { e, f, g, at, scale } = matrix(move);
  const [e0, e1, e2, f0, f1, f2, g0, g1, g2] = [...e, ...f, ...g];
  const [ox, oy, oz] = at;
  return (x, y, z) => {
    const px = x - ox;
    const py = y - oy;
    const pz = z - oz;
    return shape(px * e0 + py * f0 + pz * g0, px * e1 + py * f1 + pz * g1, px * e2 + py * f2 + pz * g2) * scale;
  };
};

/** The function that takes a point in the picture back to the shape's own space. */
export const inverse = (move) => {
  const { e, f, g, at } = matrix(move);
  return (x, y, z) => {
    const [px, py, pz] = [x - at[0], y - at[1], z - at[2]];
    return [0, 1, 2].map((i) => px * e[i] + py * f[i] + pz * g[i]);
  };
};

/** Smooth curve through points, as a list of points. */
export const curve = (points, steps = 10, closed = false) => {
  const n = points.length;
  const at = (i) => (closed ? points[(i + n) % n] : points[clamp(i, 0, n - 1)]);
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i += 1) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let s = 0; s < steps; s += 1) {
      const t = s / steps;
      out.push(
        b.map((_, k) =>
          0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)),
      );
    }
  }
  if (!closed) out.push(points[n - 1]);
  return out;
};

const polygonDistance = (pts) => (x, y) => {
  let d = Infinity;
  let s = 1;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[j];
    const [ex, ey, wx, wy] = [bx - ax, by - ay, x - ax, y - ay];
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey || 1e-12), 0, 1);
    const [qx, qy] = [wx - ex * t, wy - ey * t];
    d = min(d, qx * qx + qy * qy);
    const [c1, c2, c3] = [y >= ay, y < by, ex * wy > ey * wx];
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s;
  }
  return s * sqrt(d);
};

/** A flat outline, measured once on a grid so that it is quick to look up. */
export const flat = (pts, pad = 0.25, cells = 420) => {
  const exact = polygonDistance(pts);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0] = [min(...xs) - pad, min(...ys) - pad];
  const [w, h] = [max(...xs) + pad - x0, max(...ys) + pad - y0];
  const s = max(w, h) / cells;
  const nx = Math.ceil(w / s) + 2;
  const ny = Math.ceil(h / s) + 2;
  const g = new Float64Array(nx * ny);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) g[j * nx + i] = exact(x0 + i * s, y0 + j * s);
  return (x, y) => {
    const fx = (x - x0) / s;
    const fy = (y - y0) / s;
    const cx = clamp(fx, 0, nx - 1.001);
    const cy = clamp(fy, 0, ny - 1.001);
    const i = cx | 0;
    const j = cy | 0;
    const [u, v, k] = [cx - i, cy - j, j * nx + i];
    const d = (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + nx] * (1 - u) + g[k + nx + 1] * u) * v;
    return d + hypot(fx - cx, fy - cy) * s;
  };
};

/** Distance to an open curve, measured once on a grid. */
export const wire = (pts, pad = 0.3, cells = 420) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, y0] = [min(...xs) - pad, min(...ys) - pad];
  const s = max(max(...xs) + pad - x0, max(...ys) + pad - y0) / cells;
  const nx = Math.ceil((max(...xs) + pad - x0) / s) + 2;
  const ny = Math.ceil((max(...ys) + pad - y0) / s) + 2;
  const g = new Float64Array(nx * ny);
  const t = tube(pts.map(([x, y]) => [x, y, 0]), 0);
  for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) g[j * nx + i] = t(x0 + i * s, y0 + j * s, 0);
  return (x, y) => {
    const fx = clamp((x - x0) / s, 0, nx - 1.001);
    const fy = clamp((y - y0) / s, 0, ny - 1.001);
    const [i, j] = [fx | 0, fy | 0];
    const [u, v, k] = [fx - i, fy - j, j * nx + i];
    const d = (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + nx] * (1 - u) + g[k + nx + 1] * u) * v;
    return d + hypot((x - x0) / s - fx, (y - y0) / s - fy) * s;
  };
};

/** Turns an outline of [radius, height] points around the y axis, like a lathe. */
export const lathe = (profile, round = 0) => {
  const f = flat([[-0.0001, profile[0][1]], ...profile, [-0.0001, profile.at(-1)[1]]]);
  return (x, y, z) => f(hypot(x, z), y) - round;
};

/** Gives an outline a thickness, with softened edges. */
export const slab = (pts, half, round = 0.02) => {
  const f = flat(pts);
  return (x, y, z) => {
    const q = f(x, y) + round;
    const h = abs(z) - half + round;
    return hypot(max(q, 0), max(h, 0)) + min(max(q, h), 0) - round;
  };
};

/** A tube along a list of points. `at(p)` also tells how far along and at what angle a point lies. */
export const tube = (pts, radius) => {
  const g = [];
  let run = 0;
  for (let i = 1; i < pts.length; i += 1) {
    const [a, b] = [pts[i - 1], pts[i]];
    const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (l < 1e-9) continue;
    g.push(a[0], a[1], a[2], (b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l, l, run);
    run += l;
  }
  const s = Float64Array.from(g);
  let along = 0;
  const near = (x, y, z) => {
    let best = Infinity;
    for (let i = 0; i < s.length; i += 8) {
      const px = x - s[i];
      const py = y - s[i + 1];
      const pz = z - s[i + 2];
      let t = px * s[i + 3] + py * s[i + 4] + pz * s[i + 5];
      t = t < 0 ? 0 : t > s[i + 6] ? s[i + 6] : t;
      const e = (px - t * s[i + 3]) ** 2 + (py - t * s[i + 4]) ** 2 + (pz - t * s[i + 5]) ** 2;
      if (e < best) {
        best = e;
        along = s[i + 7] + t;
      }
    }
    return sqrt(best);
  };
  const thick = typeof radius === "function" ? radius : () => radius;
  const f = (x, y, z) => {
    const d = near(x, y, z);
    return d - thick(along / run);
  };
  f.along = (x, y, z) => {
    near(x, y, z);
    return along;
  };
  f.total = run;
  return f;
};

export const angle = (y, x) => atan2(y, x);

/** The function that takes a point in the shape's own space to the picture. */
export const forward = (move) => {
  const { e, f, g, at, scale } = matrix(move);
  const k = scale * scale;
  return (x, y, z) => [e, f, g].map((v, i) => at[i] + k * (v[0] * x + v[1] * y + v[2] * z));
};
