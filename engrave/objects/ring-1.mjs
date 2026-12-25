import { blend, box, capsule, curve, cut, ellipsoid, inverse, lathe, place, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { inside, plaque, rad, studio, TAU } from "./kit.mjs";

const { abs, hypot, PI, sin, cos, atan2, max, min, round } = Math;

/** A three-legged stool standing on two of them. */
export const stool = () => {
  const seat = lathe(curve([[0.01, 0.17], [0.5, 0.155], [0.86, 0.175], [0.97, 0.16], [1.0, 0.1], [0.98, 0.04], [0.93, 0.02], [0.95, -0.02], [0.92, -0.07], [0.84, -0.09], [0.01, -0.09]], 5));
  const leg = lathe(curve([
    [0.01, 0.02], [0.09, 0], [0.095, -0.16], [0.075, -0.24], [0.115, -0.29], [0.115, -0.34], [0.07, -0.39], [0.085, -0.52], [0.125, -0.78], [0.12, -0.98], [0.075, -1.14], [0.115, -1.19], [0.115, -1.24], [0.07, -1.29], [0.075, -1.42], [0.09, -1.62], [0.075, -1.76], [0.085, -1.82], [0.07, -1.87], [0.01, -1.88],
  ], 5));
  const parts = [{ shape: seat, bound: [0, 0.04, 0, 1.06], shine: 0.35, gloss: 18, pitch: 0.85, hatch: (x, y, z) => [17 * (hypot(x, z) - 1.4 * (y - 0.17)), 0] }];
  [[200, 0], [318, 0], [78, 1]].forEach(([a, gone], i) => {
    const [cx, cz] = [cos(rad(a)), -sin(rad(a))];
    const lean = 15;
    const turn = [-cz * -lean, 0, cx * lean];
    const pose = { at: [cx * 0.6, -0.05, cz * 0.6], turn };
    const inv = inverse(pose);
    const foot = [cx * 1.1, -1.0, cz * 1.1];
    const bound = [cx * 0.85, -1.0, cz * 0.85, 1.15];
    if (gone) parts.push({ gap: true, shape: place(leg, pose), bound });
    else parts.push({ group: `leg${i}`, shape: place(leg, pose), bound, shine: 0.5, gloss: 18, hatch: inside(inv, (x, y, z) => [30 * (y + 0.5 * hypot(x, z)), 0]) });
  });
  return { camera: { from: [0.5, 2.7, 5.6], at: [0, -0.72, 0], scale: 1240, centre: [315, 270] }, light: studio({ from: [-0.6, 0.85, 0.5] }), parts };
};

/** A canary cage. The canary is missing. */
export const cage = () => {
  const dome = curve([[0.03, 1.22], [0.25, 1.17], [0.52, 1.0], [0.74, 0.72], [0.84, 0.36], [0.86, -0.1], [0.86, -0.82]], 12);
  const bars = 18;
  const wires = [];
  for (let i = 0; i < bars; i += 1) {
    const a = ((i + 0.5) / bars) * TAU;
    wires.push({ width: 4.4, points: dome.map(([r, y]) => [r * cos(a), y, r * sin(a)]) });
  }
  const hoop = (y, r, width) => ({ width, points: Array.from({ length: 121 }, (_, i) => [r * cos((i / 120) * TAU), y, r * sin((i / 120) * TAU)]) });
  wires.push(hoop(0.36, 0.85, 5.4), hoop(0.31, 0.853, 2.6), hoop(-0.34, 0.87, 5.4), hoop(-0.39, 0.87, 2.6));
  const line = (a, b, width) => ({ width, points: Array.from({ length: 41 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / 40)) });
  wires.push(line([-0.48, -0.33, 0], [0.48, -0.33, 0], 6.5), line([-0.48, -0.33, 0], [-0.05, 1.1, 0], 2.6), line([0.48, -0.33, 0], [0.05, 1.1, 0], 2.6));
  const bird = slab(curve([
    [-0.47, 0.235], [-0.36, 0.29], [-0.27, 0.37], [-0.13, 0.4], [0.0, 0.34], [0.1, 0.21], [0.26, 0.06], [0.4, -0.13], [0.62, -0.42], [0.76, -0.62], [0.69, -0.67], [0.56, -0.56], [0.36, -0.38], [0.2, -0.3], [0.04, -0.31], [-0.12, -0.25], [-0.25, -0.12], [-0.31, 0.05], [-0.33, 0.17], [-0.36, 0.2],
  ], 7, true), 0.08, 0.03);
  return {
    camera: { from: [0.15, 1.75, 6.0], at: [0, 0.18, 0], scale: 1090, centre: [315, 272] },
    light: studio({ from: [-0.65, 0.6, 0.6] }),
    wires,
    parts: [
      { shape: lathe(curve([[0.01, -0.86], [0.84, -0.86], [0.93, -0.84], [0.95, -0.8], [0.99, -0.8], [1.0, -0.86], [0.96, -0.92], [0.92, -1.0], [0.95, -1.06], [0.93, -1.1], [0.01, -1.1]], 4)), bound: [0, -0.95, 0, 1.06], shine: 0.6, gloss: 18, hatch: (x, y, z) => [40 * (0.6 * y - hypot(x, z)), 0] },
      { shape: blend(0.03, sphere(0, 1.26, 0, 0.075), torus(0, 1.45, 0, 0.12, 0.024)), bound: [0, 1.38, 0, 0.27], shine: 0.8, hatch: (x, y) => [34 * y, 0] },
      { gap: true, shape: place(bird, { at: [-0.05, 0.0, 0.03] }), bound: [0.05, -0.1, 0.03, 0.95] },
    ],
  };
};

/** A fine cup with a second handle that nobody asked for. */
export const cup = () => {
  const wall = lathe(curve([
    [0.01, -0.62], [0.36, -0.62], [0.4, -0.6], [0.38, -0.54], [0.42, -0.48], [0.62, -0.34], [0.78, -0.08], [0.86, 0.24], [0.93, 0.5], [0.965, 0.54], [0.94, 0.56], [0.9, 0.52], [0.82, 0.24], [0.74, -0.04], [0.6, -0.26], [0.4, -0.4], [0.01, -0.44],
  ], 6));
  const saucer = lathe(curve([[0.01, -0.63], [0.44, -0.63], [0.5, -0.6], [0.74, -0.57], [1.18, -0.42], [1.42, -0.33], [1.46, -0.33], [1.44, -0.37], [1.18, -0.48], [0.72, -0.66], [0.5, -0.7], [0.48, -0.74], [0.01, -0.74]], 6));
  const ear = tube(curve([[0.86, 0.17, 0], [0.98, 0.28, 0], [1.2, 0.29, 0], [1.34, 0.12, 0], [1.27, -0.11, 0], [1.07, -0.27, 0], [0.84, -0.3, 0], [0.68, -0.23, 0]], 9), (t) => 0.05 + 0.014 * abs(t - 0.5));
  const tilt = { turn: [0, 8, 0] };
  return {
    camera: { from: [0, 2.35, 5.8], at: [0, -0.1, 0], scale: 1150, centre: [315, 300] },
    light: studio({ from: [-0.7, 0.72, 0.5] }),
    parts: [
      { group: "saucer", shape: saucer, bound: [0, -0.53, 0, 1.5], shine: 0.85, gloss: 30, hatch: (x, y, z) => [30 * hypot(x, z), 0] },
      { group: "cup", shape: wall, bound: [0, -0.03, 0, 1.16], shine: 0.95, gloss: 34, fold: 0.03, hatch: (x, y, z) => [30 * (y + 0.12 * hypot(x, z)), 0] },
      { shape: (x, y, z) => max(abs(y - 0.3) - 0.004, hypot(x, z) - 0.845), bound: [0, 0.3, 0, 0.86], shine: 1.4, gloss: 60, albedo: 0.3, hatch: (x, y, z) => [30 * hypot(x + 0.35, z + 0.2), 0], edge: 0 },
      { group: "ear", shape: place(ear, tilt), bound: [1.0, 0, 0, 0.62], shine: 0.95, gloss: 26, hatch: inside(inverse(tilt), (x, y, z) => [30 * ear.along(x, y, z), 0]) },
      { gap: true, shape: place(ear, { turn: [0, 172, 0] }), bound: [-1.0, 0, 0, 0.62] },
    ],
    strokes: [[262, 150], [318, 140], [372, 150]].map(([x, y], i) => ({
      width: 3.6,
      points: Array.from({ length: 40 }, (_, k) => [x + (9 + k * 0.32) * sin(k * 0.21 + i * 1.3), y - k * (2.7 + (i % 2) * 0.45)]),
    })),
  };
};
