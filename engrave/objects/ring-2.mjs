import { blend, box, capsule, curve, cut, ellipsoid, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { along, around, disc, faces, move, part, rad, ring, strand, studio, TAU, thread, turned, view } from "./kit.mjs";

const { abs, atan2, cos, hypot, max, min, PI, sin } = Math;

/** A plank bridge with one plank missing. */
export const bridge = () => {
  const parts = [];
  const wires = [];
  const sag = (x) => -0.34 * (1 - (x / 1.75) ** 2);
  const slope = (x) => (Math.atan((0.68 * x) / 1.75 ** 2) * 180) / PI;
  for (let i = 0; i < 12; i += 1) {
    const x = -1.65 + i * 0.3;
    parts.push(part(box(0, 0, 0, 0.125, 0.035, 0.56, 0.015), { at: [x, sag(x), 0], turn: [0, 0, slope(x)], r: 0.6, gap: i === 7, group: `plank${i}`, hatch: faces(44, "y", { grain: 0.012 }), shine: 0.15 }));
  }
  for (const z of [-0.62, 0.62]) {
    for (const x of [-1.95, 1.95]) {
      parts.push(part(turned([[0.01, 0.92], [0.07, 0.9], [0.1, 0.82], [0.07, 0.74], [0.09, 0.7], [0.085, -0.6], [0.01, -0.6]]), { at: [x, 0.1, z], r: 0.95, shine: 0.3, hatch: around(40, 0.5) }));
    }
    const rope = (lift, w) => strand(Array.from({ length: 13 }, (_, i) => [-1.95 + i * 0.325, sag(-1.95 + i * 0.325) + lift, z]), w, 6);
    wires.push(rope(0.72, 5.4), rope(0.36, 2.8));
    for (let i = 0; i < 12; i += 1) wires.push(thread([-1.65 + i * 0.3, sag(-1.65 + i * 0.3), z * 0.94], [-1.65 + i * 0.3, sag(-1.65 + i * 0.3) + 0.72, z], 2.2, 16));
  }
  return { camera: view([1.7, 2.1, 5.4], [0, 0.1, 0]), light: studio(), parts, wires };
};

const ticks = (count, from, to, z, width, skip = 0) =>
  Array.from({ length: count }, (_, i) => i)
    .filter((i) => !skip || i % skip)
    .map((i) => {
      const a = (i / count) * TAU;
      return thread([cos(a) * from, sin(a) * from, z], [cos(a) * to, sin(a) * to, z], width, 8);
    });

/** A compass without its needle. */
export const compass = () => {
  const pose = { turn: [38, 0, 0] };
  const body = turned([[0.01, 0.0], [0.86, 0.0], [0.87, 0.1], [0.92, 0.14], [0.98, 0.12], [1.0, 0.04], [0.98, -0.14], [0.9, -0.22], [0.01, -0.22]]);
  const star = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * TAU + PI / 2;
    const r = i % 2 ? 0.13 : i % 4 === 0 ? 0.6 : 0.36;
    star.push([cos(a) * r, sin(a) * r]);
  }
  const lie = { turn: [38 - 90, 0, 0] };
  const needle = slab([[0, 0.72], [0.085, 0], [0, -0.72], [-0.085, 0]], 0.02, 0.008);
  return {
    camera: view([0.3, 1.5, 6]),
    light: studio({ from: [-0.65, 0.75, 0.45] }),
    parts: [
      part(body, { ...pose, r: 1.05, shine: 0.9, hatch: (x, y, z) => [34 * (hypot(x, z) - 0.7 * y), 0] }),
      part(slab(star, 0.02, 0.004), { ...lie, r: 0.66, shine: 0.2, albedo: 0.35, hatch: (x, y) => [60 * (x + y) * 0.7, 0], c: [0, 0, 0] }),
      part(blend(0.02, sphere(0, 0, 0.05, 0.075), sphere(0, 0, 0.12, 0.04)), { ...lie, r: 0.2, shine: 1, hatch: disc(60) }),
      part(blend(0.03, torus(0, 1.18, 0, 0.13, 0.034), sphere(0, 1.02, 0, 0.07)), { ...lie, c: [0, 1.12, 0], r: 0.26, shine: 0.9, hatch: along(1, 50) }),
      part(needle, { at: [0, 0.075, 0.06], turn: [38 - 90, 0, -34], r: 0.76, gap: true }),
    ],
    wires: move([...ticks(72, 0.74, 0.8, 0.012, 1.7, 9), ...ticks(8, 0.68, 0.81, 0.012, 4)], lie),
  };
};

/** A pocket watch with one hand missing. */
export const watch = () => {
  const lie = { turn: [-22, 14, 0] };
  const up = { turn: [68, 0, 0] };
  const inner = (s, o) => ({ ...part(s, o) });
  const body = turned([[0.01, 0.06], [0.84, 0.06], [0.86, 0.12], [0.92, 0.16], [0.98, 0.13], [1.0, 0.04], [0.97, -0.1], [0.86, -0.2], [0.01, -0.26]]);
  const pose = { turn: [-22, 14, 0] };
  const flatBody = (x, y, z) => body(x, z, -y);
  const hand = slab(curve([[0, 0.5], [0.035, 0.4], [0.075, 0.3], [0.03, 0.22], [0.022, 0], [0.03, -0.1], [0, -0.13], [-0.03, -0.1], [-0.022, 0], [-0.03, 0.22], [-0.075, 0.3], [-0.035, 0.4]], 5, true), 0.012, 0.005);
  const long = slab(curve([[0, 0.76], [0.03, 0.6], [0.05, 0.4], [0.032, 0.1], [0.036, -0.12], [0, -0.17], [-0.036, -0.12], [-0.032, 0.1], [-0.05, 0.4], [-0.03, 0.6]], 5, true), 0.012, 0.005);
  const spin = (deg) => ({ at: [0, 0, 0], turn: [-22, 14, deg] });
  const lift = (s, h) => (x, y, z) => s(x, y, z - h);
  return {
    camera: view([0, 0.2, 6]),
    light: studio({ from: [-0.6, 0.7, 0.6] }),
    parts: [
      inner(flatBody, { ...pose, r: 1.06, shine: 0.9, hatch: (x, y, z) => [36 * (hypot(x, y) - 0.8 * z), 0], albedo: 1 }),
      part(blend(0.03, rod([0, 0.96, 0], [0, 1.14, 0], 0.07), rod([0, 1.12, 0], [0, 1.26, 0], 0.115, 0.03)), { ...pose, c: [0, 1.1, 0], r: 0.24, shine: 0.9, hatch: along(0, 70) }),
      part(torus(0, 1.32, 0, 0.21, 0.036), { ...pose, c: [0, 1.32, 0], r: 0.26, shine: 0.9, hatch: (x, y) => [11 * atan2(y - 1.32, x), x < 0 && abs(y - 1.32) < 0.02 ? 1 : 0] }),
      part(lift(hand, 0.1), { ...spin(-90), c: [0, 0.2, 0.1], r: 0.4, shine: 0.2, albedo: 0.2, hatch: along(1, 60) }),
      part(lift(long, 0.13), { ...spin(-38), c: [0, 0.3, 0.13], r: 0.52, gap: true }),
      part(lift(sphere(0, 0, 0, 0.05), 0.14), { ...pose, c: [0, 0, 0.14], r: 0.06, shine: 1, hatch: disc(80) }),
    ],
    wires: move([...ticks(12, 0.6, 0.75, 0.07, 5.2), ...ticks(60, 0.77, 0.8, 0.07, 1.8, 5), ring(0.81, 0.07, 1.6), ring(0.17, 0.07, 1.6)].map((w) => w), lie).concat(move([strand([[0.02, 1.52, 0], [0.4, 1.62, 0.05], [0.85, 1.4, 0.1], [1.25, 1.5, 0], [1.6, 1.3, 0]], 5, 10)], lie)),
  };
};

/** A house of cards. One card is only its shape. */
export const cardhouse = () => {
  const sheet = box(0, 0, 0, 0.36, 0.5, 0.007, 0.004);
  const face = (x, y, z, n) => {
    if (abs(n[2]) < 0.6) return [60 * y, 2];
    const edge = max(abs(x) / 0.36, abs(y) / 0.5);
    return edge > 0.86 ? [52 * x, n[2] > 0 ? 3 : 4] : [40 * (x + y) * 0.71, n[2] > 0 ? 0 : 1];
  };
  const parts = [];
  const lean = 19;
  const h = cos(rad(lean)) * 0.5;
  const w = sin(rad(lean)) * 0.5;
  const tent = (x, y, id, gone) => {
    for (const s of [-1, 1]) {
      parts.push(part((px, py, pz) => sheet(pz, py, px), { at: [x + s * w, y + h, 0], turn: [0, 0, s * lean], r: 0.64, gap: gone === s, group: `${id}${s}`, hatch: (px, py, pz, n) => face(pz, py, px, [n[2], n[1], n[0]]), shine: 0.15 }));
    }
  };
  tent(-0.72, -1, "a", 0);
  tent(0.0, -1, "b", 0);
  tent(0.72, -1, "c", 0);
  const flat = (x, y, id) => parts.push(part(box(0, 0, 0, 0.36, 0.007, 0.36, 0.004), { at: [x, y, 0], r: 0.54, group: id, hatch: (px, py, pz, n) => (abs(n[1]) > 0.6 ? [40 * (px + pz) * 0.71, n[1] > 0 ? 0 : 1] : [60 * py, 2]), shine: 0.15 }));
  flat(-0.36, -1 + 2 * h + 0.008, "f1");
  flat(0.37, -1 + 2 * h + 0.008, "f2");
  tent(-0.36, -1 + 2 * h + 0.016, "d", 0);
  tent(0.36, -1 + 2 * h + 0.016, "e", 1);
  flat(0, -1 + 4 * h + 0.024, "f3");
  tent(0, -1 + 4 * h + 0.032, "g", 0);
  return { camera: view([4.3, 1.25, 4.9], [0, 0.3, 0]), light: studio({ from: [0.75, 0.55, 0.85], back: [-0.8, 0.3, -0.2] }), parts };
};

/** Three burnt matches and one that is only its shape. */
export const matches = () => {
  const parts = [];
  const fresh = blend(0.03, box(0, 0, 0, 0.05, 1.0, 0.05, 0.01), ellipsoid(0, 1.06, 0, 0.1, 0.17, 0.1));
  [[-0.95, 5, 0.34], [-0.4, -3, -0.42], [0.18, 2, 0.24]].forEach(([x, tilt, bend], i) => {
    const top = tube(curve([[0, 0.1, 0], [0.006, 0.3, 0.01], [bend * 0.12, 0.5, 0.02], [bend * 0.4, 0.7, 0], [bend * 0.62, 0.86 - i * 0.04, -0.02]], 8), (t) => 0.044 - 0.02 * t + 0.007 * sin(t * 31 + i * 2));
    parts.push(part(box(0, -0.45, 0, 0.05, 0.58, 0.05, 0.01), { at: [x, 0, 0], turn: [0, 24, tilt], c: [0, -0.45, 0], r: 0.6, group: `m${i}`, hatch: faces(46, "y"), shine: 0.1 }));
    parts.push(part(blend(0.03, top, ellipsoid(bend * 0.68, 0.9 - i * 0.04, -0.02, 0.05, 0.075, 0.048)), { at: [x, 0, 0], turn: [0, 24, tilt], c: [bend * 0.8, 0.6, 0], r: 0.75, group: `b${i}`, hatch: around(64, 0.1), albedo: 0.12, shine: 0.5, gloss: 7 }));
  });
  parts.push(part(fresh, { at: [0.8, -0.02, 0], turn: [0, 24, -4], c: [0, 0.1, 0], r: 1.2, gap: true }));
  return { camera: view([0.4, 0.6, 6]), light: studio(), parts };
};

/** An egg cup, ready. The egg is only its shape. */
export const egg = () => {
  const cup = turned([[0.01, 0.02], [0.2, 0.05], [0.4, 0.2], [0.5, 0.42], [0.53, 0.56], [0.57, 0.57], [0.57, 0.52], [0.53, 0.36], [0.44, 0.14], [0.26, -0.04], [0.12, -0.12], [0.1, -0.2], [0.17, -0.26], [0.1, -0.32], [0.12, -0.46], [0.24, -0.58], [0.44, -0.66], [0.47, -0.72], [0.01, -0.72]]);
  const saucer = turned([[0.01, -0.72], [0.5, -0.72], [0.8, -0.68], [1.1, -0.58], [1.22, -0.55], [1.23, -0.58], [1.1, -0.66], [0.8, -0.76], [0.5, -0.8], [0.01, -0.8]]);
  const shell = turned([[0.005, 1.36], [0.12, 1.33], [0.26, 1.22], [0.38, 1.02], [0.45, 0.78], [0.47, 0.55], [0.43, 0.34], [0.3, 0.16], [0.12, 0.08], [0.005, 0.07]]);
  const spoon = blend(0.05, cut(ellipsoid(0, 0.03, -0.62, 0.15, 0.06, 0.22), ellipsoid(0, 0.08, -0.62, 0.138, 0.07, 0.2)), tube(curve([[0, 0.02, -0.42], [0, 0.05, -0.2], [0, 0.06, 0.3], [0, 0.03, 0.72]], 6), (t) => 0.024 + 0.012 * t));
  return {
    camera: view([0.2, 1.9, 6], [0, 0.1, 0]),
    light: studio(),
    parts: [
      part(saucer, { c: [0, -0.68, 0], r: 1.26, shine: 0.85, hatch: (x, y, z) => [32 * hypot(x, z), 0] }),
      part(cup, { c: [0, -0.08, 0], r: 0.9, shine: 0.85, fold: 0.03, hatch: around(38, 0.4) }),
      part(spoon, { at: [0.82, -0.53, 0.3], turn: [0, 24, 0], r: 0.95, shine: 0.95, hatch: along(2, 40) }),
      part(shell, { c: [0, 0.7, 0], r: 0.72, gap: true }),
    ],
  };
};

/** A magnifying glass without its lens. */
export const magnifier = () => {
  const pose = { turn: [-10, 26, 38] };
  const handle = turned([[0.01, -0.86], [0.08, -0.86], [0.1, -0.92], [0.07, -0.97], [0.09, -1.02], [0.13, -1.2], [0.15, -1.55], [0.13, -1.9], [0.1, -2.06], [0.14, -2.12], [0.12, -2.2], [0.01, -2.22]]);
  return {
    camera: view([0, 0.4, 6.4]),
    light: studio(),
    parts: [
      part(union(torus(0, 0, 0, 0.8, 0.07), torus(0, 0, 0.055, 0.76, 0.03), torus(0, 0, -0.055, 0.76, 0.03)), { ...pose, r: 0.9, shine: 0.95, hatch: (x, y) => [42 * atan2(y, x) * 0.75, x < 0 && abs(y) < 0.004 ? 1 : 0] }),
      part(handle, { ...pose, c: [0, -1.5, 0], r: 0.78, shine: 0.7 }),
      part((x, y, z) => max(hypot(x, y) - 0.72, abs(z) - 0.03), { ...pose, r: 0.74, gap: true }),
    ],
  };
};

/** A balance with one of its pans missing. */
export const balance = () => {
  const column = turned([[0.01, 1.16], [0.05, 1.12], [0.09, 1.02], [0.05, 0.94], [0.07, 0.86], [0.055, 0.4], [0.1, 0.3], [0.06, 0.22], [0.065, -0.5], [0.12, -0.6], [0.09, -0.7], [0.2, -0.82], [0.42, -0.94], [0.56, -0.98], [0.58, -1.08], [0.01, -1.08]]);
  const beam = blend(0.04, tube(curve([[-1.25, 0.72, 0.09], [-0.8, 0.84, 0.09], [-0.3, 0.82, 0.09], [0, 0.9, 0.09], [0.3, 0.82, 0.09], [0.8, 0.84, 0.09], [1.25, 0.72, 0.09]], 8), 0.042), sphere(-1.25, 0.7, 0.09, 0.07), sphere(1.25, 0.7, 0.09, 0.07), sphere(0, 0.88, 0.09, 0.1));
  const pan = turned([[0.01, -0.16], [0.3, -0.13], [0.48, -0.05], [0.56, 0.03], [0.58, 0.02], [0.5, -0.09], [0.3, -0.18], [0.01, -0.21]]);
  const wires = [];
  for (const s of [-1, 1]) for (const a of [40, 160, 280]) wires.push(thread([s * 1.25, 0.66, 0.09], [s * 1.25 + cos(rad(a)) * 0.56, -0.36, 0.09 + sin(rad(a)) * 0.56], 2.6));
  return {
    camera: view([0.5, 1.5, 6.2]),
    light: studio(),
    parts: [
      part(column, { r: 1.2, shine: 0.85 }),
      part(beam, { c: [0, 0.8, 0.09], r: 1.4, shine: 0.85, hatch: along(0, 38) }),
      part(pan, { at: [-1.25, -0.38, 0.09], c: [0, -0.08, 0], r: 0.62, shine: 0.95, hatch: (x, y, z) => [36 * (hypot(x, z) + 0.5 * y), 0] }),
      part(pan, { at: [1.25, -0.38, 0.09], c: [0, -0.08, 0], r: 0.62, gap: true }),
    ],
    wires,
  };
};

/** A stoppered bottle. Nobody wrote on its label. */
export const bottle = () => {
  const glass = turned([[0.01, 0.5], [0.17, 0.5], [0.25, 0.47], [0.24, 0.42], [0.15, 0.38], [0.145, 0.2], [0.17, 0.1], [0.4, -0.04], [0.53, -0.18], [0.56, -0.32], [0.55, -1.12], [0.5, -1.22], [0.01, -1.22]]);
  const stopper = turned([[0.01, 1.02], [0.1, 1.0], [0.2, 0.9], [0.22, 0.78], [0.16, 0.66], [0.09, 0.6], [0.11, 0.55], [0.12, 0.45], [0.01, 0.45]]);
  const label = (x, y, z) => max(abs(hypot(x, z) - 0.565) - 0.012, abs(y + 0.66) - 0.3, abs(atan2(x, z)) * 0.56 - 0.44);
  return {
    camera: view([-0.5, 0.9, 6]),
    light: studio({ from: [-0.7, 0.55, 0.6] }),
    parts: [
      part(glass, { c: [0, -0.4, 0], r: 1.04, shine: 1.1, gloss: 30, hatch: around(38, 0.3) }),
      part(stopper, { c: [0, 0.74, 0], r: 0.38, shine: 1, hatch: around(42, 0.3) }),
      part(label, { c: [0, -0.66, 0.4], r: 0.62, step: 0.7, gap: true }),
    ],
  };
};

/** A pair of scissors with one blade missing. */
export const scissors = () => {
  const blade = slab(curve([[-0.02, 1.35], [0.05, 1.1], [0.11, 0.6], [0.13, 0.1], [0.12, -0.1], [0.05, -0.2], [0.02, -0.4], [-0.07, -0.4], [-0.09, -0.2], [-0.07, 0.0], [-0.05, 0.6], [-0.035, 1.1]], 6, true), 0.03, 0.012);
  const bow = (x, y, z) => hypot(hypot((x + 0.2) * 1.18, (y + 0.86) * 0.86) - 0.3, z) - 0.062;
  const shank = tube(curve([[-0.02, -0.3, 0], [-0.03, -0.45, 0], [-0.08, -0.6, 0]], 6), 0.055);
  const half = blend(0.05, blade, bow, shank);
  const mirror = (x, y, z) => half(-x, y, z);
  return {
    camera: view([-0.6, 0.8, 6.2]),
    light: studio({ from: [-0.55, 0.65, 0.7] }),
    parts: [
      part(half, { at: [0, 0, 0.034], turn: [0, 0, 20], c: [-0.05, 0.1, 0], r: 1.36, step: 0.8, shine: 0.9, hatch: (x, y, z) => [38 * (y + 0.4 * x), 0] }),
      part(mirror, { at: [0, 0, -0.034], turn: [0, 0, -20], c: [0.05, 0.1, 0], r: 1.36, step: 0.8, gap: true }),
      part(blend(0.01, rod([0, 0, -0.09], [0, 0, 0.1], 0.07, 0.02)), { r: 0.16, shine: 1, hatch: disc(70) }),
    ],
  };
};
