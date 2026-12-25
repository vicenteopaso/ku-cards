import { blend, box, capsule, curve, cut, ellipsoid, inverse, lathe, place, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { inside, plaque, rad, studio, TAU } from "./kit.mjs";

const { abs, hypot, PI, sin, cos, atan2, max, min, round } = Math;

/** A spiral stair with one step missing. */
export const stair = () => {
  const [n, turn, rise, r1] = [21, rad(27), 0.2, 1.22];
  const gone = 10;
  const a0 = rad(82) - gone * turn;
  const parts = [
    { shape: rod([0, -2.3, 0], [0, 2.62, 0], 0.105), bound: [0, 0.16, 0, 2.55], hatch: (x, y) => [38 * y, 0], shine: 0.6 },
    { shape: blend(0.02, sphere(0, 2.73, 0, 0.15), torus(0, 2.59, 0, 0.11, 0.035, "y")), bound: [0, 2.69, 0, 0.24], hatch: (x, y) => [36 * y, 0], shine: 0.9 },
  ];
  const wires = [];
  for (let i = 0; i < n; i += 1) {
    const mid = a0 + i * turn;
    const y0 = -2.0 + i * rise;
    const half = turn * 0.6;
    const shape = (x, y, z) => {
      const r = hypot(x, z);
      let a = atan2(z, x) - mid;
      a -= TAU * round(a / TAU);
      const qa = (abs(a) - half) * r + 0.012;
      const qr = max(r - r1, 0.09 - r) + 0.012;
      const qy = abs(y - y0) - 0.036 + 0.012;
      return hypot(max(qa, 0), max(qr, 0), max(qy, 0)) + min(max(qa, qr, qy), 0) - 0.012;
    };
    const bound = [cos(mid) * 0.6, y0, sin(mid) * 0.6, 0.7];
    if (i === gone) {
      parts.push({ gap: true, shape, bound });
      continue;
    }
    parts.push({ group: `step${i}`, shape, step: 0.75, bound, shine: 0.2, gloss: 14, hatch: (x, y, z, m) => (abs(m[1]) > 0.7 ? [34 * hypot(x, z), m[1] > 0 ? 0 : 1] : [60 * y, 2]) });
    const at = (d) => [cos(mid + d) * (r1 - 0.07), sin(mid + d) * (r1 - 0.07)];
    for (const d of [-turn / 4, turn / 4]) {
      const [px, pz] = at(d);
      const lift = 0.62 + (d / turn) * rise;
      wires.push({ width: 2.7, points: Array.from({ length: 24 }, (_, k) => [px, y0 + 0.03 + ((lift - 0.03) * k) / 23, pz]) });
    }
  }
  for (const [f, t] of [[-0.5, gone - 0.5], [gone + 0.5, n - 0.5]]) {
    const pts = [];
    for (let i = f; i <= t + 1e-9; i += 0.05) pts.push([cos(a0 + i * turn) * (r1 - 0.07), -2.0 + i * rise + 0.63, sin(a0 + i * turn) * (r1 - 0.07)]);
    wires.push({ width: 6.4, points: pts });
  }
  return { camera: { from: [0.3, 3.3, 6.6], at: [0, 0.2, 0], scale: 905, centre: [315, 276] }, light: studio({ from: [-0.6, 0.8, 0.55], soft: 12 }), parts, wires };
};

/** Four pawns from one mould. The nearest is only the shape. */
export const pawns = () => {
  const profile = curve([
    [0.01, 1.3], [0.12, 1.28], [0.21, 1.19], [0.245, 1.05], [0.21, 0.92], [0.13, 0.84], [0.14, 0.815], [0.27, 0.79], [0.275, 0.755], [0.15, 0.73], [0.125, 0.66], [0.14, 0.45], [0.19, 0.25], [0.29, 0.1], [0.3, 0.05], [0.27, 0.03], [0.36, -0.02], [0.39, -0.1], [0.36, -0.15], [0.42, -0.18], [0.44, -0.26], [0.42, -0.3], [0.01, -0.3],
  ], 5);
  const pawn = lathe(profile);
  const spots = [[-1.12, -1.75], [-0.52, -0.75], [0.12, 0.25], [0.86, 1.25]];
  return {
    camera: { from: [0.35, 1.05, 6.2], at: [-0.05, 0.42, 0], scale: 1180, centre: [303, 268] },
    light: studio({ from: [-0.6, 0.7, 0.62], soft: 8 }),
    parts: spots.map(([x0, z0], i) => ({
      group: `pawn${i}`,
      shape: place(pawn, { at: [x0, 0, z0] }),
      bound: [x0, 0.5, z0, 0.94],
      ...(i === 3 ? { gap: true } : { shine: 0.85, gloss: 24, hatch: (x, y, z) => [34 * (y - 0.35 * hypot(x - x0, z - z0)), 0] }),
    })),
  };
};
