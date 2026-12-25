import { blend, box, capsule, curve, cut, ellipsoid, inverse, lathe, place, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { inside, plaque, rad, studio, TAU } from "./kit.mjs";

const { abs, hypot, PI, sin, cos, atan2, max, min, round } = Math;

/** A stone arch, seen from below, without its keystone. */
export const arch = () => {
  const [count, r0, r1, deep] = [9, 0.98, 1.72, 0.42];
  const step = PI / count;
  const stone = (i, lift = 0) => {
    const mid = (i + 0.5) * step;
    const half = step / 2 - 0.011;
    const [rm, rh] = [(r0 + r1) / 2 + lift, (r1 - r0) / 2 + [0.02, -0.01, 0.015, 0, 0.12, 0, -0.012, 0.018, 0][i]];
    return (x, y, z) => {
      const r = hypot(x, y);
      let a = atan2(y, x) - mid;
      if (a < -PI) a += TAU;
      const qa = abs(a) * r - half * r + 0.03;
      const qr = abs(r - rm) - rh + 0.03;
      const qz = abs(z) - deep - (i === 4 ? 0.05 : 0) + 0.03;
      return hypot(max(qa, 0), max(qr, 0), max(qz, 0)) + min(max(qa, qr, qz), 0) - 0.03;
    };
  };
  const face = (id) => (x, y, z, n) => (abs(n[2]) > 0.7 ? [34 * hypot(x, y), id * 4] : [34 * z, id * 4 + 1 + (n[1] > 0 ? 1 : 0)]);
  const parts = [];
  for (let i = 0; i < count; i += 1) {
    const a = (i + 0.5) * step;
    const c = [cos(a) * 1.35, sin(a) * 1.35, 0, 0.72];
    if (i === 4) parts.push({ gap: true, shape: stone(i, 0.1), bound: [0, 1.45, 0, 0.8] });
    else parts.push({ group: `s${i}`, shape: stone(i), step: 0.85, bound: c, hatch: face(i), shine: 0.08, gloss: 10 });
  }
  for (const s of [-1, 1]) {
    for (let k = 0; k < 2; k += 1) {
      const y = -0.2 - k * 0.4;
      parts.push({
        group: `p${s}${k}`,
        shape: box(s * 1.35, y, 0, 0.37 + (k ? 0.04 : 0), 0.188, deep + (k ? 0.03 : 0), 0.03),
        bound: [s * 1.35, y, 0, 0.66],
        hatch: (x, py, z, n) => (abs(n[2]) > 0.7 ? [34 * py, 0] : abs(n[1]) > 0.7 ? [34 * z, 1] : [34 * z, 2]),
        shine: 0.08,
        gloss: 10,
      });
    }
  }
  return { camera: { from: [1.75, -0.75, 6], at: [0, 0.62, 0], scale: 905, centre: [315, 282] }, light: studio({ from: [-0.55, 0.62, 0.75], soft: 7 }), parts };
};

/** A cabinet of card drawers. The new column has nothing in it. */
export const table = () => {
  const [w, h] = [0.62, 0.42];
  const parts = [];
  const X = (c) => (c - 1.5) * (w + 0.06);
  const Y = (r) => (1.5 - r) * (h + 0.06);
  parts.push({
    shape: cut(box(0, 0, -0.45, 1.46, 1.06, 0.46, 0.02), box(0, 0, 0, 1.38, 0.98, 0.3, 0.01)),
    bound: [0, 0, -0.45, 1.9],
    hatch: (x, y, z, n) => (abs(n[2]) > 0.6 ? [30 * (x + y), 0] : abs(n[1]) > 0.6 ? [34 * z, 1] : [34 * z, 2]),
    shine: 0.1,
    albedo: 0.8,
  });
  for (let c = 0; c < 4; c += 1) {
    for (let r = 0; r < 4; r += 1) {
      const [x, y] = [X(c), Y(r)];
      const out = [[0, 0, 0.16], [0, 0, 0], [0, 0.3, 0], [0, 0, 0]][r][c] ?? 0;
      const front = box(x, y, -0.28 + out, w / 2, h / 2, 0.34, 0.025);
      const pull = blend(0.03, rod([x, y - 0.06, out], [x, y - 0.06, 0.12 + out], 0.022), sphere(x, y - 0.06, 0.14 + out, 0.058));
      const b = [x, y, -0.2 + out, 0.62];
      if (c === 3) {
        parts.push({ gap: true, shape: front, bound: b });
        continue;
      }
      const frame = cut(box(x, y + 0.08, 0.06 + out, 0.16, 0.062, 0.014, 0.008), box(x, y + 0.08, 0.08 + out, 0.128, 0.036, 0.03, 0.002));
      parts.push({
        group: `d${c}${r}`,
        shape: front,
        bound: b,
        hatch: (px, py, z, n) => {
          const grain = 0.028 * sin(px * 5.2 + r * 2.1 + c * 1.3) + 0.012 * sin(px * 13 + c * 4 + r);
          return abs(n[2]) > 0.6 ? [36 * (py + grain) + r, 0] : abs(n[1]) > 0.6 ? [36 * z, 1] : [36 * z, 2];
        },
        shine: 0.12,
        gloss: 14,
      });
      parts.push({ group: `f${c}${r}`, shape: frame, bound: [x, y + 0.08, 0.06 + out, 0.19], hatch: (px, py) => [40 * (px + py), 0], shine: 0.8 });
      parts.push({ group: `k${c}${r}`, shape: pull, bound: [x, y - 0.06, 0.08 + out, 0.14], hatch: (px, py, z) => [34 * hypot(px - x, py - y + 0.06), 0], shine: 0.9, gloss: 20 });
    }
  }
  return { camera: { from: [-2.6, 1.35, 5.6], at: [0.02, 0.0, -0.1], scale: 1130, centre: [312, 278] }, light: studio({ from: [-0.35, 0.8, 0.75] }), parts };
};

/** A plug on a braided cable, reaching for a socket that is not there. */
export const plug = () => {
  const cable = tube(curve([[-3.4, -1.7, -0.5], [-2.6, -1.35, -0.3], [-2.0, -0.55, -0.05], [-1.95, 0.25, 0.05], [-1.45, 0.42, 0.05], [-1.1, 0.12, 0], [-0.72, 0, 0]], 14), 0.085);
  const body = place(lathe(curve([
    [0.01, 0.62], [0.36, 0.62], [0.43, 0.58], [0.44, 0.5], [0.44, 0.18], [0.41, 0.02], [0.3, -0.12], [0.2, -0.24], [0.17, -0.34], [0.175, -0.4], [0.15, -0.44], [0.145, -0.5], [0.165, -0.54], [0.15, -0.58], [0.13, -0.66], [0.01, -0.67],
  ], 5)), { turn: [0, 0, -90], at: [-0.1, 0, 0] });
  const pins = union(rod([0.4, 0.17, 0], [1.02, 0.17, 0], 0.062, 0.03), rod([0.4, -0.17, 0], [1.02, -0.17, 0], 0.062, 0.03));
  const socket = place(cut(cut(slab(plaque(0.64, 0.64), 0.022, 0.012), rod([0, 0.17, -1], [0, 0.17, 1], 0.1)), rod([0, -0.17, -1], [0, -0.17, 1], 0.1)), { turn: [0, -90, 0], at: [2.15, 0, 0] });
  const twist = (x, y, z) => {
    const s = cable.along(x, y, z);
    return s;
  };
  return {
    camera: { from: [-3.6, 1.6, 4.9], at: [0.42, -0.08, 0], scale: 1090, centre: [322, 262] },
    light: studio({ from: [-0.35, 0.85, 0.6] }),
    parts: [
      { group: "cable", off: true, shape: cable, bound: [-1.9, -0.5, -0.1, 2.0], step: 0.9, hatch: (x, y, z, n) => [22 * twist(x, y, z) + 1.5 * n[1], 0], shine: 0.25, pitch: 1.15 },
      { shape: body, bound: [-0.1, 0, 0, 0.82], hatch: (x, y, z) => [30 * (x - 0.6 * hypot(y, z)), 0], shine: 0.6, gloss: 26 },
      { shape: pins, bound: [0.7, 0, 0, 0.45], hatch: (x) => [30 * x, 0], shine: 0.9, gloss: 18 },
      { gap: true, shape: socket, bound: [2.15, 0, 0, 1.0] },
    ],
  };
};

/** A bell, swinging, with nothing inside to strike it. */
export const bell = () => {
  const wall = curve([
    [0.02, 1.2], [0.2, 1.19], [0.33, 1.12], [0.4, 0.98], [0.43, 0.78], [0.47, 0.5], [0.54, 0.22], [0.66, -0.04], [0.84, -0.26], [0.98, -0.37], [1.0, -0.43],
    [0.95, -0.46], [0.86, -0.42], [0.72, -0.28], [0.58, -0.06], [0.46, 0.2], [0.39, 0.5], [0.35, 0.8], [0.28, 0.96], [0.02, 1.02],
  ], 6);
  const lean = { turn: [0, 0, -15], at: [0.02, 0.05, 0] };
  const inv = inverse(lean);
  const bands = union(torus(0, 0.86, 0, 0.424, 0.017, "y"), torus(0, 0.795, 0, 0.432, 0.017, "y"), torus(0, -0.12, 0, 0.728, 0.019, "y"), torus(0, -0.19, 0, 0.785, 0.019, "y"));
  return {
    camera: { from: [0.3, -1.75, 5.0], at: [0.02, 0.32, 0], scale: 1190, centre: [312, 262] },
    light: studio({ from: [-0.8, 0.42, 0.7] }),
    parts: [
      { group: "bell", shape: place(union(lathe(wall), bands), lean), bound: [0.1, 0.4, 0, 1.4], step: 0.85, shine: 0.75, gloss: 22, hatch: inside(inv, (x, y, z, n) => [30 * (y - 0.4 * hypot(x, z)), 0]) },
      { shape: place(union(torus(0, 1.42, 0, 0.16, 0.048), box(0, 1.24, 0, 0.13, 0.05, 0.09, 0.03)), lean), bound: [0.38, 1.42, 0, 0.36], shine: 0.7, hatch: inside(inv, (x, y) => [30 * atan2(y - 1.42, x) * 0.4, 0]) },
      { gap: true, bound: [-0.1, -0.4, 0, 0.85], shape: place(blend(0.1, capsule(0, 0.5, 0, 0, -0.4, 0, 0.04, 0.055), sphere(0, -0.56, 0, 0.2), capsule(0, -0.7, 0, 0, -0.86, 0, 0.07, 0.055)), lean) },
    ],
  };
};

/** Three old keys on one ring. One of them is only its shape. */
export const keys = () => {
  const bow = blend(0.03, torus(0, -0.34, 0, 0.15, 0.042), torus(-0.165, -0.58, 0, 0.15, 0.042), torus(0.165, -0.58, 0, 0.15, 0.042), sphere(0, -0.5, 0, 0.075));
  const shaft = blend(0.02, rod([0, -0.74, 0], [0, -2.18, 0], 0.052, 0.03), torus(0, -0.82, 0, 0.05, 0.036, "y"), torus(0, -0.91, 0, 0.055, 0.04, "y"), torus(0, -1.0, 0, 0.05, 0.03, "y"), torus(0, -1.62, 0, 0.05, 0.028, "y"), sphere(0, -2.2, 0, 0.06));
  const bit = cut(cut(cut(box(0.2, -1.9, 0, 0.17, 0.2, 0.036, 0.012), box(0.29, -1.9, 0, 0.06, 0.028, 0.2, 0.004)), box(0.17, -1.79, 0, 0.026, 0.05, 0.2, 0.004)), box(0.17, -2.02, 0, 0.026, 0.05, 0.2, 0.004));
  const key = union(blend(0.02, bow, shaft), bit);
  const parts = [{ shape: torus(0, 0, 0, 0.3, 0.034), bound: [0, 0, 0, 0.36], hatch: (x, y) => [11 * atan2(y, x), x < 0 && abs(y) < 0.02 ? 1 : 0], shine: 0.9, gloss: 16 }];
  [[-30, -0.07, 62], [1, 0.05, 78], [31, 0.16, 118]].forEach(([deg, z, yaw], i) => {
    const hang = 0.12;
    const at = [sin(rad(deg)) * hang, -cos(rad(deg)) * hang, z];
    const turn = [0, [24, -14, 16][i], deg];
    const pose = { at, turn };
    const shape = place(place(key, { at: [0, -0.02, 0], turn: [0, [18, -20, 0][i], 0] }), { at, turn: [0, 0, deg] });
    const c = [sin(rad(deg)) * 1.42, -cos(rad(deg)) * 1.42, z, 1.32];
    if (i === 2) parts.push({ gap: true, shape, bound: c });
    else {
      const inv = inverse({ at, turn: [0, 0, deg] });
      parts.push({ group: `key${i}`, shape, bound: c, step: 0.85, shine: 0.85, gloss: 16, hatch: inside(inv, (x, y) => [30 * (y + 0.25 * x), 0]) });
    }
  });
  return { camera: { from: [0.2, -0.9, 6.4], at: [0, -1.02, 0], scale: 1200, centre: [315, 272] }, light: studio({ from: [-0.6, 0.55, 0.75], soft: 12 }), parts };
};

/** A place laid for someone, without the knife. */
export const setting = () => {
  const plate = lathe(curve([
    [0.01, 0.045], [0.4, 0.045], [0.6, 0.05], [0.69, 0.075], [0.76, 0.13], [0.8, 0.15], [0.84, 0.15], [1.1, 0.2], [1.15, 0.215], [1.165, 0.2], [1.12, 0.17], [0.8, 0.1], [0.72, 0.02], [0.6, 0], [0.01, 0],
  ], 6));
  const tine = (x) => curve([[x, 0.02, -1.08], [x, 0.09, -0.92], [x, 0.11, -0.72], [x * 0.9, 0.06, -0.5]], 6);
  const tines = blend(0.02, ...[-0.12, -0.04, 0.04, 0.12].map((x) => tube(tine(x), (t) => 0.013 + 0.013 * t)));
  const fork = blend(0.04,
    tines,
    ellipsoid(0, 0.05, -0.42, 0.155, 0.035, 0.18),
    tube(curve([[0, 0.045, -0.32], [0, 0.07, -0.1], [0, 0.08, 0.3], [0, 0.055, 0.7], [0, 0.035, 0.98]], 6), (t) => 0.034 + 0.012 * t),
    ellipsoid(0, 0.035, 0.92, 0.085, 0.03, 0.22));
  const blade = slab(curve([[-0.05, 1.04], [0.02, 1.0], [0.075, 0.86], [0.1, 0.6], [0.1, 0.18], [0.085, 0.02], [0.04, -0.06], [0.045, -0.2], [0.065, -0.45], [0.085, -0.8], [0.075, -1.0], [0, -1.07], [-0.075, -1.0], [-0.075, -0.8], [-0.055, -0.45], [-0.045, -0.2], [-0.05, 0], [-0.06, 0.5]], 6, true), 0.03, 0.012);
  const at = { at: [-1.5, 0, 0], turn: [0, 3, 0] };
  const inv = inverse(at);
  return {
    camera: { from: [0, 5.5, 2.7], at: [0, 0, 0], scale: 1050, centre: [315, 272] },
    light: studio({ from: [-0.85, 0.5, -0.4], back: [0.8, 0.3, 0.6], rim: 0.4, soft: 6, key: 1.25 }),
    parts: [
      { shape: plate, bound: [0, 0.1, 0, 1.25], shine: 0.7, gloss: 30, hatch: (x, y, z) => [40 * hypot(x, z), 0],
        // Turned silver catches the light in two opposite fans.
        shade: (x, y, z) => 0.34 + 0.86 * abs(cos(atan2(z, x) - rad(38))) ** 1.6 },
      { shape: place(fork, at), bound: [-1.5, 0.05, 0, 1.2], shine: 1, gloss: 14, hatch: inside(inv, (x, y, z) => [30 * (z + 0.5 * abs(x)), 0]) },
      { gap: true, bound: [1.5, 0.04, 0, 1.2], shape: place(place(blade, { turn: [-90, 0, 0] }), { at: [1.5, 0.05, 0.0], turn: [0, -3, 0] }) },
    ],
  };
};
