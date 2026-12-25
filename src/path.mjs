// A path is a list of absolute commands. Curves are always cubic, so the same
// path can be written to SVG and to PDF without any conversion loss.

const KAPPA = 0.5522847498307936;

/** To a tenth of a card unit, which is a hundredth of a millimetre on paper. */
export const round = (n) => {
  const r = Math.round(n * 10) / 10;
  return Object.is(r, -0) ? 0 : r;
};

export class Path {
  constructor(commands = []) {
    this.commands = commands;
  }

  M(x, y) {
    this.commands.push(["M", x, y]);
    return this;
  }

  L(x, y) {
    this.commands.push(["L", x, y]);
    return this;
  }

  C(x1, y1, x2, y2, x, y) {
    this.commands.push(["C", x1, y1, x2, y2, x, y]);
    return this;
  }

  Q(x1, y1, x, y) {
    const [px, py] = this.end();
    return this.C(
      px + (2 / 3) * (x1 - px),
      py + (2 / 3) * (y1 - py),
      x + (2 / 3) * (x1 - x),
      y + (2 / 3) * (y1 - y),
      x,
      y,
    );
  }

  /** Arc around (cx, cy) from angle a to angle b, in degrees, clockwise on screen when b > a. */
  arc(cx, cy, r, a, b, { move = false } = {}) {
    const rad = Math.PI / 180;
    const steps = Math.max(1, Math.ceil(Math.abs(b - a) / 90));
    const step = ((b - a) / steps) * rad;
    const k = (4 / 3) * Math.tan(step / 4);
    let t = a * rad;
    const start = [cx + r * Math.cos(t), cy + r * Math.sin(t)];
    if (move) this.M(...start);
    else this.L(...start);
    for (let i = 0; i < steps; i += 1) {
      const u = t + step;
      this.C(
        cx + r * (Math.cos(t) - k * Math.sin(t)),
        cy + r * (Math.sin(t) + k * Math.cos(t)),
        cx + r * (Math.cos(u) + k * Math.sin(u)),
        cy + r * (Math.sin(u) - k * Math.cos(u)),
        cx + r * Math.cos(u),
        cy + r * Math.sin(u),
      );
      t = u;
    }
    return this;
  }

  Z() {
    this.commands.push(["Z"]);
    return this;
  }

  end() {
    for (let i = this.commands.length - 1; i >= 0; i -= 1) {
      const c = this.commands[i];
      if (c.length > 1) return c.slice(-2);
    }
    return [0, 0];
  }

  add(...paths) {
    for (const p of paths) this.commands.push(...p.commands);
    return this;
  }

  /** Apply the matrix [a b c d e f] (same order as SVG and PDF). */
  transform([a, b, c, d, e, f]) {
    return new Path(
      this.commands.map(([op, ...n]) => {
        const out = [op];
        for (let i = 0; i < n.length; i += 2) {
          out.push(a * n[i] + c * n[i + 1] + e, b * n[i] + d * n[i + 1] + f);
        }
        return out;
      }),
    );
  }

  translate(x, y) {
    return this.transform([1, 0, 0, 1, x, y]);
  }

  scale(sx, sy = sx) {
    return this.transform([sx, 0, 0, sy, 0, 0]);
  }

  rotate(degrees, cx = 0, cy = 0) {
    const t = (degrees * Math.PI) / 180;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    return this.transform([c, s, -s, c, cx - c * cx + s * cy, cy - s * cx - c * cy]);
  }

  /** Box around all points, including curve handles, so it never reports too small a box. */
  bounds() {
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [, ...n] of this.commands) {
      for (let i = 0; i < n.length; i += 2) {
        x0 = Math.min(x0, n[i]);
        x1 = Math.max(x1, n[i]);
        y0 = Math.min(y0, n[i + 1]);
        y1 = Math.max(y1, n[i + 1]);
      }
    }
    return { x0, y0, x1, y1 };
  }

  toSvg() {
    return this.commands.map(([op, ...n]) => op + n.map(round).join(" ")).join("");
  }

  toPdf() {
    const ops = { M: "m", L: "l", C: "c", Z: "h" };
    return this.commands.map(([op, ...n]) => [...n.map(round), ops[op]].join(" ")).join("\n");
  }
}

export const path = () => new Path();

export const polygon = (...points) => {
  const p = path().M(...points[0]);
  for (const q of points.slice(1)) p.L(...q);
  return p.Z();
};

export const rect = (x, y, w, h) =>
  polygon([x, y], [x + w, y], [x + w, y + h], [x, y + h]);

/** Rounded rectangle. `r` is one radius or [top left, top right, bottom right, bottom left]. */
export const roundRect = (x, y, w, h, r) => {
  const [tl, tr, br, bl] = Array.isArray(r) ? r : [r, r, r, r];
  const k = 1 - KAPPA;
  const p = path().M(x + tl, y).L(x + w - tr, y);
  if (tr) p.C(x + w - tr * k, y, x + w, y + tr * k, x + w, y + tr);
  p.L(x + w, y + h - br);
  if (br) p.C(x + w, y + h - br * k, x + w - br * k, y + h, x + w - br, y + h);
  p.L(x + bl, y + h);
  if (bl) p.C(x + bl * k, y + h, x, y + h - bl * k, x, y + h - bl);
  p.L(x, y + tl);
  if (tl) p.C(x, y + tl * k, x + tl * k, y, x + tl, y);
  return p.Z();
};

export const ellipse = (cx, cy, rx, ry = rx) => {
  const [a, b] = [rx * KAPPA, ry * KAPPA];
  return path()
    .M(cx + rx, cy)
    .C(cx + rx, cy + b, cx + a, cy + ry, cx, cy + ry)
    .C(cx - a, cy + ry, cx - rx, cy + b, cx - rx, cy)
    .C(cx - rx, cy - b, cx - a, cy - ry, cx, cy - ry)
    .C(cx + a, cy - ry, cx + rx, cy - b, cx + rx, cy)
    .Z();
};
