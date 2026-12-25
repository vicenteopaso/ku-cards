// The fine pattern behind the engraving, as on a banknote: rings of waves around
// one centre. Two sets turn in opposite directions, and the lace is where they cross.
// On a card the centre is the unknown part, so the whole ground points to it.

import { path } from "./path.mjs";

const TAU = 2 * Math.PI;

/** A closed smooth curve through points, as cubics. Parts outside `box` are left out. */
const through = (points, box) => {
  const n = points.length;
  const p = path();
  const inside = ([x, y]) => x > box.x0 && x < box.x1 && y > box.y0 && y < box.y1;
  let open = false;
  for (let i = 0; i < n; i += 1) {
    const [a, b, c, d] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    if (!inside(b) && !inside(c)) {
      open = false;
      continue;
    }
    if (!open) p.M(...b);
    open = true;
    p.C(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]);
  }
  return p;
};

/**
 * @param waves how many waves go round
 * @param swing how far a wave reaches in and out
 * @param twist how far each ring is turned against the one inside it, in waves
 */
export const rings = ({ cx, cy, from, to, step, waves, swing, twist, box, squash = 1 }) => {
  const all = path();
  let k = 0;
  for (let r = from; r <= to; r += step) {
    const points = [];
    const count = waves * 4;
    const reach = swing * Math.min(1, r / (from + step * 6) + 0.15);
    for (let i = 0; i < count; i += 1) {
      const t = (i / count) * TAU;
      const d = r + reach * Math.sin(t * waves + k * twist * TAU);
      points.push([cx + d * Math.cos(t), cy + d * Math.sin(t) * squash]);
    }
    all.add(through(points, box));
    k += 1;
  }
  return all;
};
