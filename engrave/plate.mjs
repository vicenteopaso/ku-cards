// Turns a model into an engraved plate.
//
// 1. Look: follow a ray into the model for every point of the picture, and note
//    which part it meets, how brightly that spot is lit, and its `hatch`: a number
//    that rises steadily across the surface.
// 2. Cut: draw the lines along which `hatch` is a whole number. They follow the
//    form because the number does. Each line is made as wide as the light there
//    asks for, so tone comes from width alone, as on a steel plate.
//
// A part marked `gap` is not known. It is never engraved, it stays blank paper, and
// it casts no shadow on anything.

import { clamp, smooth } from "./sdf.mjs";

const { abs, hypot, max, min, sqrt, floor, ceil, log2 } = Math;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = hypot(...a);
  return a.map((v) => v / l);
};

let hit = -1;
/** Distance to the nearest part; `hit` says which. A part's `bound` is a ball around it, so most parts cost nothing. */
const nearest = (parts, x, y, z, solidOnly) => {
  let d = Infinity;
  hit = -1;
  for (let i = 0; i < parts.length; i += 1) {
    const p = parts[i];
    if (solidOnly && (p.gap || p.noShadow)) continue;
    const b = p.bound;
    if (b) {
      const e = sqrt((x - b[0]) ** 2 + (y - b[1]) ** 2 + (z - b[2]) ** 2) - b[3];
      if (e > d) continue;
      if (e > 0.25) {
        d = e;
        hit = i;
        continue;
      }
    }
    const e = p.shape(x, y, z);
    if (e < d) {
      d = e;
      hit = i;
    }
  }
  return d;
};

const look = (model, view, res, quick = false) => {
  const { parts, camera, light } = model;
  const { x0, y0, x1, y1 } = view;
  const [w, h] = [ceil((x1 - x0) * res) + 1, ceil((y1 - y0) * res) + 1];
  const f = unit(sub(camera.at, camera.from));
  const r = unit(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const L = unit(light.from);
  const back = unit(light.back);
  const part = new Int16Array(w * h).fill(-1);
  const face = new Int32Array(w * h);
  const hatch = new Float64Array(w * h);
  const tone = new Float32Array(w * h);
  const depth = new Float32Array(w * h).fill(1e9);
  const [ox, oy, oz] = camera.from;
  const everywhere = parts.some((p) => !p.bound);
  for (let j = 0; j < h; j += 1) {
    for (let i = 0; i < w; i += 1) {
      const sx = (x0 + i / res - camera.centre[0]) / camera.scale;
      const sy = -(y0 + j / res - camera.centre[1]) / camera.scale;
      let dx = f[0] + r[0] * sx + u[0] * sy;
      let dy = f[1] + r[1] * sx + u[1] * sy;
      let dz = f[2] + r[2] * sx + u[2] * sy;
      const l = hypot(dx, dy, dz);
      dx /= l;
      dy /= l;
      dz /= l;
      let t = Infinity;
      let far = everywhere ? 30 : 0;
      if (everywhere) t = 0.5;
      else {
        for (const { bound: b } of parts) {
          const [cx, cy, cz] = [b[0] - ox, b[1] - oy, b[2] - oz];
          const m = cx * dx + cy * dy + cz * dz;
          const off = b[3] ** 2 - (cx * cx + cy * cy + cz * cz - m * m);
          if (off <= 0) continue;
          t = min(t, m - sqrt(off));
          far = max(far, m + sqrt(off));
        }
      }
      let k = -1;
      for (let s = 0; s < 260 && t < far; s += 1) {
        const d = nearest(parts, ox + dx * t, oy + dy * t, oz + dz * t, false);
        if (d < 0.0007) {
          k = hit;
          break;
        }
        t += d * (parts[hit].step ?? 0.92);
      }
      if (k < 0) continue;
      const q = j * w + i;
      const p = parts[k];
      const [x, y, z] = [ox + dx * t, oy + dy * t, oz + dz * t];
      part[q] = k;
      depth[q] = t;
      if (p.gap || quick) continue;
      const e = 0.0015;
      const g = p.shape;
      const n = unit([
        g(x + e, y, z) - g(x - e, y, z),
        g(x, y + e, z) - g(x, y - e, z),
        g(x, y, z + e) - g(x, y, z - e),
      ]);
      const [hv, fc] = p.hatch(x, y, z, n);
      hatch[q] = hv;
      face[q] = fc ?? 0;
      let lit = 1;
      const [bx, by, bz] = [x + n[0] * 0.008, y + n[1] * 0.008, z + n[2] * 0.008];
      const ndl = n[0] * L[0] + n[1] * L[1] + n[2] * L[2];
      if (ndl > 0) {
        for (let m = 0, s = 0.02; m < 50 && s < 5; m += 1) {
          const d = nearest(parts, bx + L[0] * s, by + L[1] * s, bz + L[2] * s, true);
          lit = min(lit, (light.soft * d) / s);
          if (lit < 0.004) break;
          s += clamp(d, 0.015, 0.4);
        }
      } else lit = 0;
      let ao = 0;
      for (let m = 1; m <= 5; m += 1) {
        const a = 0.05 * m;
        const d = nearest(parts, x + n[0] * a, y + n[1] * a, z + n[2] * a, true);
        ao += (a - min(d, a)) / a / 1.9 ** (m - 1);
      }
      const open = clamp(1 - 0.72 * ao, 0, 1);
      const facing = clamp(-(n[0] * dx + n[1] * dy + n[2] * dz), 0, 1);
      const H = unit([L[0] - dx, L[1] - dy, L[2] - dz]);
      const spec = max(0, n[0] * H[0] + n[1] * H[1] + n[2] * H[2]) ** (p.gloss ?? 40) * (p.shine ?? 0.35);
      // A second light from behind keeps the dark side readable.
      const rim = max(0, n[0] * back[0] + n[1] * back[1] + n[2] * back[2] + 0.15) * (1 - facing) ** 1.7;
      const edge = (1 - facing) ** 4 * 0.35;
      const clean = clamp(lit, 0, 1);
      let v = light.ambient * open * (0.65 + 0.35 * n[1]) + light.key * max(0, ndl) ** 1.15 * clean * (0.4 + 0.6 * open);
      v = v * (p.albedo ?? 1) + spec * clean + (rim * light.rim + edge) * (0.35 + 0.65 * open);
      if (p.shade) v *= p.shade(x, y, z, n);
      tone[q] = clamp(v, 0, 1);
    }
  }
  const project = ([x, y, z]) => {
    const v = [x - ox, y - oy, z - oz];
    const deep = v[0] * f[0] + v[1] * f[1] + v[2] * f[2];
    return [
      camera.centre[0] + ((v[0] * r[0] + v[1] * r[1] + v[2] * r[2]) / deep) * camera.scale,
      camera.centre[1] - ((v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / deep) * camera.scale,
      hypot(...v),
    ];
  };
  return { w, h, res, x0, y0, part, face, hatch, tone, depth, project, L, eye: camera.from };
};

/**
 * Thin wire is drawn as one line each, because it is too thin to engrave. It hides
 * behind whatever is nearer, and gets a dark margin where it passes in front.
 */
const strung = (seen, wires = []) => {
  const { w, h, res, x0, y0, depth, project, L, eye } = seen;
  const out = [];
  for (const { points, width, shine = 1 } of wires) {
    let run = [];
    let near = 0;
    const flush = () => {
      if (run.length > 3) {
        const line = thin(run, 0.06);
        out.push({ depth: near / run.length, line: tidy(swell(line)), margin: tidy(swell(line.map(([x, y, v]) => [x, y, v + 4.2]))) });
      }
      run = [];
      near = 0;
    };
    points.forEach((q, i) => {
      const [x, y, d] = project(q);
      const [a, b] = [points[max(0, i - 1)], points[min(points.length - 1, i + 1)]];
      const T = unit(sub(b, a));
      const V = unit(sub(eye, q));
      const along = T[0] * L[0] + T[1] * L[1] + T[2] * L[2];
      const see = T[0] * V[0] + T[1] * V[1] + T[2] * V[2];
      // Light on a thread: brightest where it lies across the light.
      const light = 0.35 + 0.65 * max(0, sqrt(1 - along * along) * sqrt(1 - see * see) - along * see) ** 2.2;
      const [px, py] = [clamp(Math.round((x - x0) * res), 0, w - 1), clamp(Math.round((y - y0) * res), 0, h - 1)];
      if (depth[py * w + px] < d - 0.03) flush();
      else {
        run.push([x, y, width * clamp(light * shine, 0.25, 1.1)]);
        near += d;
      }
    });
    flush();
  }
  return out.sort((a, b) => b.depth - a.depth).map(({ line, margin }) => ({ line, margin }));
};

/** Leaves a thin dark margin where a nearer part passes in front, so that shapes stay apart. */
const separate = ({ w, h, res, part, face, depth }, parts, margin) => {
  const keep = new Uint8Array(w * h);
  const R = max(1, Math.round(margin * res));
  const ring = [];
  for (let a = 0; a < 16; a += 1) {
    for (const f of [1, 0.5]) {
      ring.push([Math.round(R * f * Math.cos((a * Math.PI) / 8)), Math.round(R * f * Math.sin((a * Math.PI) / 8))]);
    }
  }
  for (let j = 0; j < h; j += 1) {
    for (let i = 0; i < w; i += 1) {
      const q = j * w + i;
      if (part[q] < 0) continue;
      const blank = parts[part[q]].gap;
      let ok = 1;
      for (const [dx, dy] of ring) {
        const [a, b] = [i + dx, j + dy];
        if (a < 0 || b < 0 || a >= w || b >= h) continue;
        const n = b * w + a;
        if (part[n] < 0) continue;
        if (part[n] === part[q] && blank) continue;
        const gap = parts[part[n]].gap;
        if (depth[q] - depth[n] > (gap && !blank ? -0.02 : blank ? 0 : (parts[part[q]].fold ?? 0.05))) {
          ok = 0;
          break;
        }
      }
      keep[q] = ok;
    }
  }
  return keep;
};

const chain = (segments) => {
  // Joins short pieces that share an end into long lines.
  const at = new Map();
  const add = (k, s) => (at.has(k) ? at.get(k).push(s) : at.set(k, [s]));
  segments.forEach((s) => {
    add(s[0], s);
    add(s[3], s);
  });
  const used = new Set();
  const lines = [];
  const walk = (start, from) => {
    const pts = [];
    let s = start;
    let k = from;
    while (s && !used.has(s)) {
      used.add(s);
      const flip = s[0] !== k;
      if (!pts.length) pts.push(flip ? [s[4], s[5]] : [s[1], s[2]]);
      pts.push(flip ? [s[1], s[2]] : [s[4], s[5]]);
      k = flip ? s[0] : s[3];
      s = at.get(k).find((o) => !used.has(o));
    }
    return pts;
  };
  for (const [k, list] of at) if (list.length === 1 && !used.has(list[0])) lines.push(walk(list[0], k));
  for (const s of segments) if (!used.has(s)) lines.push(walk(s, s[0]));
  return lines;
};

const contours = ({ w, h, part, face, hatch }, keep) => {
  const groups = new Map();
  for (let j = 0; j < h - 1; j += 1) {
    for (let i = 0; i < w - 1; i += 1) {
      const a = j * w + i;
      const c = [a, a + 1, a + w + 1, a + w];
      if (!keep[c[0]] || !keep[c[1]] || !keep[c[2]] || !keep[c[3]]) continue;
      const [p, f] = [part[a], face[a]];
      if (c.some((q) => part[q] !== p || face[q] !== f)) continue;
      const v = c.map((q) => hatch[q]);
      const [lo, hi] = [min(...v), max(...v)];
      if (hi - lo > 6 || hi - lo < 1e-9) continue;
      for (let k = ceil(lo); k <= floor(hi); k += 1) {
        const cuts = [];
        for (let e = 0; e < 4; e += 1) {
          const [va, vb] = [v[e], v[(e + 1) % 4]];
          if (va < k === vb < k) continue;
          const t = (k - va) / (vb - va);
          const x = [i + t, i + 1, i + 1 - t, i][e];
          const y = [j, j + t, j + 1, j + 1 - t][e];
          const id = [2 * a, 2 * (a + 1) + 1, 2 * (a + w), 2 * a + 1][e];
          cuts.push([id, x, y]);
        }
        const key = `${p}|${f}|${k}`;
        if (!groups.has(key)) groups.set(key, { k, part: p, segments: [] });
        for (let m = 0; m + 1 < cuts.length; m += 2) groups.get(key).segments.push([...cuts[m], ...cuts[m + 1]]);
      }
    }
  }
  return [...groups.values()].flatMap(({ k, part: p, segments }) =>
    chain(segments).filter((l) => l.length > 3).map((points) => ({ k, part: p, points })));
};

const twos = (k) => {
  if (k === 0) return 30;
  let n = 0;
  let v = abs(k);
  while (v % 2 === 0) {
    v /= 2;
    n += 1;
  }
  return n;
};

const sampler = ({ w, h }, field) => (x, y) => {
  const [a, b] = [clamp(x, 0, w - 1.001), clamp(y, 0, h - 1.001)];
  const [i, j] = [a | 0, b | 0];
  const [u, v, q] = [a - i, b - j, j * w + i];
  return (field[q] * (1 - u) + field[q + 1] * u) * (1 - v) + (field[q + w] * (1 - u) + field[q + w + 1] * u) * v;
};

const soften = (points, times) => {
  let p = points;
  for (let n = 0; n < times; n += 1) {
    p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : [0, 1].map((a) => (p[i - 1][a] + 2 * q[a] + p[i + 1][a]) / 4)));
  }
  return p;
};

const thin = (points, tolerance) => {
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const [p, q] = [points[a], points[b]];
    let worst = tolerance;
    let at = -1;
    for (let i = a + 1; i < b; i += 1) {
      const t = (i - a) / (b - a);
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      const l = hypot(dx, dy) || 1e-9;
      const off = abs((points[i][0] - p[0]) * dy - (points[i][1] - p[1]) * dx) / l;
      const wide = abs(points[i][2] - (p[2] + (q[2] - p[2]) * t)) * 0.7;
      const e = max(off, wide);
      if (e > worst) [worst, at] = [e, i];
    }
    if (at > 0) {
      keep[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
};

/** A line of changing width, as a closed outline. */
const swell = (points) => {
  const n = points.length;
  const [left, right] = [[], []];
  for (let i = 0; i < n; i += 1) {
    const [a, b] = [points[max(0, i - 1)], points[min(n - 1, i + 1)]];
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
    const l = hypot(dx, dy) || 1;
    const [ox, oy] = [(-dy / l) * (points[i][2] / 2), (dx / l) * (points[i][2] / 2)];
    left.push([points[i][0] + ox, points[i][1] + oy]);
    right.push([points[i][0] - ox, points[i][1] - oy]);
  }
  return [...left, ...right.reverse()];
};

const outlineOf = ({ w, h, res, x0, y0 }, inside, raw = false) => {
  // The edge of a set of points, as closed loops.
  const segments = [];
  const v = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : inside[j * w + i]);
  for (let j = -1; j < h; j += 1) {
    for (let i = -1; i < w; i += 1) {
      const c = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)];
      const a = (j + 1) * (w + 2) + i + 1;
      const cuts = [];
      for (let e = 0; e < 4; e += 1) {
        if (c[e] === c[(e + 1) % 4]) continue;
        cuts.push([
          [2 * a, 2 * (a + 1) + 1, 2 * (a + w + 2), 2 * a + 1][e],
          [i + 0.5, i + 1, i + 0.5, i][e],
          [j, j + 0.5, j + 1, j + 0.5][e],
        ]);
      }
      for (let m = 0; m + 1 < cuts.length; m += 2) segments.push([...cuts[m], ...cuts[m + 1]]);
    }
  }
  return chain(segments)
    .filter((l) => l.length > 24)
    .map((l) => {
      let p = l;
      for (let n = 0; n < 8; n += 1) p = p.map((q, i) => [0, 1].map((a) => (p.at(i - 1)[a] + 2 * q[a] + p[(i + 1) % p.length][a]) / 4));
      if (raw) return p;
      return thin(p.map(([x, y]) => [x0 + x / res, y0 + y / res, 0]), 0.09).map(([x, y]) => [x, y]);
    });
};

const tidy = (pts) => pts.map(([x, y]) => [Math.round(x * 10) / 10, Math.round(y * 10) / 10]);

/** A crisp edge around each object, drawn only where the object itself ends. */
const edges = (seen, keep, parts, margin) => {
  const { w, h, res, x0, y0, part, depth, tone } = seen;
  const groups = new Map();
  parts.forEach((p, i) => {
    if (!p.gap && p.edge !== 0) groups.set(p.group ?? i, [...(groups.get(p.group ?? i) ?? []), i]);
  });
  const lines = [];
  const R = Math.round(margin * res * 1.3);
  for (const [, members] of groups) {
    const own = new Set(members);
    const mask = new Uint8Array(w * h);
    for (let q = 0; q < w * h; q += 1) mask[q] = keep[q] && own.has(part[q]) ? 1 : 0;
    for (const loop of outlineOf(seen, mask, true)) {
      let run = [];
      const flush = () => {
        if (run.length > 8) lines.push(tidy(swell(thin(run, 0.07))));
        run = [];
      };
      for (const [x, y] of loop) {
        const [i, j] = [Math.round(x), Math.round(y)];
        let near = 1e9;
        let inner = 0;
        let count = 0;
        for (let a = 0; a < 12; a += 1) {
          const [c, d] = [Math.cos((a * Math.PI) / 6), Math.sin((a * Math.PI) / 6)];
          const n = (clamp(Math.round(j + d * R), 0, h - 1)) * w + clamp(Math.round(i + c * R), 0, w - 1);
          if (own.has(part[n])) {
            near = min(near, depth[n]);
            inner += tone[n];
            count += 1;
          }
        }
        let hidden = false;
        for (let a = 0; a < 12 && !hidden; a += 1) {
          const n = (clamp(Math.round(j + Math.sin((a * Math.PI) / 6) * R), 0, h - 1)) * w + clamp(Math.round(i + Math.cos((a * Math.PI) / 6) * R), 0, w - 1);
          hidden = part[n] >= 0 && !own.has(part[n]) && depth[n] < near - 0.02;
        }
        if (hidden || !count) flush();
        else run.push([x0 + x / res, y0 + y / res, 0.75 + 1.1 * (inner / count) ** 0.8]);
      }
      flush();
    }
  }
  return lines;
};

/** Scales a model's picture by `k` around the origin and moves it by `tx`, `ty`. */
const shift = (m, k, tx, ty) => ({
  ...m,
  camera: { ...m.camera, scale: m.camera.scale * k, centre: [m.camera.centre[0] * k + tx, m.camera.centre[1] * k + ty] },
  strokes: m.strokes?.map((s) => ({ ...s, points: s.points.map(([x, y]) => [x * k + tx, y * k + ty]) })),
});

/** The box around a model on the card, without the parts marked `off`, and the middle of the unknown part. */
const extent = (m, view, res) => {
  const { w, h, x0, y0, part, project } = look(m, view, res, true);
  let [a, b, c, d] = [Infinity, Infinity, -Infinity, -Infinity];
  let [gx, gy, n] = [0, 0, 0];
  const add = (x, y) => {
    a = min(a, x);
    b = min(b, y);
    c = max(c, x);
    d = max(d, y);
  };
  for (let q = 0; q < w * h; q += 1) {
    if (part[q] < 0) continue;
    const { off, gap } = m.parts[part[q]];
    const [x, y] = [x0 + (q % w) / res, y0 + floor(q / w) / res];
    if (!off) add(x, y);
    if (gap) {
      gx += x;
      gy += y;
      n += 1;
    }
  }
  for (const { points } of m.wires ?? []) for (const p of points) add(...project(p).slice(0, 2));
  for (const { points } of m.strokes ?? []) for (const [x, y] of points) add(x, y);
  return { a, b, c, d, gx: gx / n, gy: gy / n };
};

/** Makes the object `width` wide, and puts the middle of its unknown part at `x`, `y`. */
export const place = (model, [width, x, y]) => {
  const view = { x0: 0, y0: 0, x1: 700, y1: 700 };
  let m = model;
  // Bring the whole object into view first, because a model can start at any size.
  for (let turn = 0; turn < 3; turn += 1) {
    const { a, b, c, d } = extent(m, { x0: -400, y0: -400, x1: 1030, y1: 1000 }, 0.4);
    const k = min(560 / (c - a), 560 / (d - b));
    m = shift(m, k, 350 - ((a + c) / 2) * k, 350 - ((b + d) / 2) * k);
  }
  const { a, c, gx, gy } = extent(m, view, 1);
  const k = width / (c - a);
  return shift(m, k, x - gx * k, y - gy * k);
};

export const engrave = (model, view, { res = 1.5, pitch = 3.35, margin = 2.3, finest = 0.5, full = 0.86 } = {}) => {
  const seen = look(model, view, res);
  const { parts } = model;
  const { w, h, x0, y0, part, hatch } = seen;
  const keep = separate(seen, parts, margin);
  const tone = sampler(seen, seen.tone);
  const spacingAt = (x, y) => {
    // How far apart the lines are here, in card units.
    const [i, j] = [clamp(Math.round(x), 1, w - 2), clamp(Math.round(y), 1, h - 2)];
    const q = j * w + i;
    const same = (n) => part[n] === part[q] && seen.face[n] === seen.face[q];
    const step = (a, b) => (same(a) && same(b) ? (hatch[b] - hatch[a]) / 2 : same(a) ? hatch[q] - hatch[a] : same(b) ? hatch[b] - hatch[q] : 0);
    return 1 / (hypot(step(q - 1, q + 1), step(q - w, q + w)) * res + 1e-6);
  };
  const lines = [];
  for (const { k, part: p, points } of contours(seen, keep)) {
    const { gamma = model.gamma ?? 1.1, pitch: own = 1 } = parts[p];
    const rank = twos(k);
    const aim = pitch * own;
    const run = soften(points, 3).map(([x, y]) => {
      const v = tone(x, y);
      const s = spacingAt(x, y);
      const m = max(0, ceil(log2(aim / s)));
      const S = min(s * 2 ** m, aim * 2.2);
      const f = m > 0 ? smooth(1.45, 1.95, S / aim) : 0;
      let wide = 0;
      if (rank >= m) wide = S * (1 - 0.5 * f);
      else if (rank === m - 1) wide = S * 0.5 * f;
      return [x0 + x / res, y0 + y / res, wide * v ** gamma * full];
    });
    const widths = run.map((q) => q[2]);
    for (let n = 0; n < 5; n += 1) {
      for (let i = 1; i < run.length - 1; i += 1) widths[i] = (widths[i - 1] + 2 * widths[i] + widths[i + 1]) / 4;
    }
    let piece = [];
    const flush = () => {
      if (piece.length > 4) lines.push(tidy(swell(thin(piece, 0.07))));
      piece = [];
    };
    run.forEach((q, i) => (widths[i] < finest ? flush() : piece.push([q[0], q[1], widths[i]])));
    flush();
  }
  const gap = parts.flatMap((p, i) => {
    if (!p.gap) return [];
    const blank = new Uint8Array(w * h);
    for (let q = 0; q < w * h; q += 1) blank[q] = keep[q] && part[q] === i ? 1 : 0;
    const loops = outlineOf(seen, blank).map(tidy);
    return loops.length ? [loops] : [];
  });
  const flat = (model.strokes ?? []).map(({ points, width }) =>
    tidy(swell(points.map(([x, y], i) => [x, y, width * Math.sin((Math.PI * (i + 0.15)) / (points.length - 0.7)) ** 0.8]))));
  // The whole object as one shape, so that the ground can stop at its edge.
  const solid = new Uint8Array(w * h);
  for (let q = 0; q < w * h; q += 1) solid[q] = part[q] >= 0 ? 1 : 0;
  return {
    mass: outlineOf(seen, solid).map(tidy),
    lines: [...lines, ...edges(seen, keep, parts, margin), ...flat],
    gap,
    wires: strung(seen, model.wires),
  };
};
