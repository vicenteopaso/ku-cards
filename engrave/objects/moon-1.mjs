import { blend, box, capsule, curve, cut, ellipsoid, inverse, lathe, place, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { inside, plaque, rad, studio, TAU } from "./kit.mjs";

const { abs, hypot, PI, sin, cos, atan2, max, min, round } = Math;

/** A candle at night, without its flame. */
export const candle = () => {
  const dish = lathe(curve([[0.01, -0.92], [0.7, -0.92], [0.98, -0.84], [1.1, -0.7], [1.14, -0.68], [1.13, -0.73], [1.02, -0.9], [0.74, -1.02], [0.62, -1.04], [0.01, -1.04]], 6));
  const holder = lathe(curve([[0.01, -0.3], [0.24, -0.3], [0.36, -0.28], [0.38, -0.31], [0.27, -0.35], [0.25, -0.44], [0.2, -0.5], [0.24, -0.56], [0.2, -0.62], [0.24, -0.76], [0.36, -0.88], [0.4, -0.93], [0.01, -0.94]], 5));
  const wax = blend(0.05, rod([0, -0.4, 0], [0, 0.62, 0], 0.19, 0.03), torus(0, 0.6, 0, 0.155, 0.045, "y"), capsule(-0.13, 0.58, 0.14, -0.145, 0.22, 0.15, 0.035, 0.052), capsule(0.08, 0.58, 0.17, 0.085, 0.38, 0.18, 0.03, 0.046), capsule(0.17, 0.58, 0.05, 0.185, 0.02, 0.055, 0.032, 0.05));
  const flame = lathe(curve([[0.005, 1.5], [0.035, 1.38], [0.095, 1.2], [0.15, 1.02], [0.165, 0.9], [0.13, 0.8], [0.06, 0.745], [0.005, 0.735]], 8));
  const grip = { at: [1.0, -0.62, 0.45], turn: [0, -24, 0] };
  return {
    camera: { from: [0.2, 1.65, 6.0], at: [0.06, 0.12, 0], scale: 1160, centre: [315, 282] },
    light: studio({ from: [-0.7, 0.68, 0.5], key: 0.98 }),
    wires: [{ width: 5, points: curve([[0, 0.62, 0], [0.004, 0.68, 0], [0.012, 0.74, 0.01]], 12) }],
    parts: [
      { group: "dish", shape: dish, bound: [0, -0.86, 0, 1.18], shine: 0.95, gloss: 20, hatch: (x, y, z) => [28 * (hypot(x, z) + 0.6 * y), 0] },
      { shape: holder, bound: [0, -0.6, 0, 0.55], shine: 0.95, gloss: 20, hatch: (x, y, z) => [32 * (y - 0.5 * hypot(x, z)), 0] },
      { shape: place(torus(0.16, 0, 0, 0.24, 0.045), grip), bound: [1.15, -0.62, 0.5, 0.42], shine: 0.95, gloss: 16, hatch: inside(inverse(grip), (x, y) => [8 * atan2(y, x - 0.16), x < 0.16 && abs(y) < 0.01 ? 1 : 0]) },
      { shape: wax, bound: [0, 0.1, 0, 0.78], shine: 0.35, gloss: 12, hatch: (x, y, z) => [28 * (y - 0.3 * hypot(x, z)), 0] },
      { gap: true, shape: place(flame, { turn: [0, 0, -2] }), bound: [0, 1.1, 0, 0.46] },
    ],
  };
};
