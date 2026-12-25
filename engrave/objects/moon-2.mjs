import { blend, box, capsule, curve, cut, ellipsoid, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { along, around, disc, faces, move, part, rad, ring, strand, studio, TAU, thread, turned, view } from "./kit.mjs";

const { abs, atan2, cos, hypot, max, min, PI, round, sin, sqrt } = Math;

/** A lighthouse without its light. */
export const lighthouse = () => {
  const tower = turned([[0.01, 0.62], [0.3, 0.62], [0.36, 0.6], [0.36, 0.54], [0.25, 0.5], [0.235, 0.44], [0.27, 0.1], [0.33, -0.5], [0.42, -1.06], [0.5, -1.12], [0.52, -1.24], [0.01, -1.24]]);
  const roof = turned([[0.01, 1.42], [0.03, 1.38], [0.035, 1.26], [0.075, 1.2], [0.05, 1.14], [0.16, 1.06], [0.25, 0.96], [0.27, 0.93], [0.26, 0.9], [0.01, 0.9]]);
  const rocks = (x, y, z) => blend(0.16, ellipsoid(0, -1.38, 0, 0.95, 0.26, 0.7), ellipsoid(-0.62, -1.42, 0.3, 0.42, 0.24, 0.36), ellipsoid(0.68, -1.44, 0.24, 0.46, 0.2, 0.4), ellipsoid(0.24, -1.34, 0.46, 0.36, 0.22, 0.3))(x, y, z) - 0.035 * sin(9 * x + 2 * z) * sin(8 * y + 1) * cos(7 * z);
  const wires = [];
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * TAU;
    wires.push(thread([cos(a) * 0.34, 0.62, sin(a) * 0.34], [cos(a) * 0.34, 0.76, sin(a) * 0.34], 2.2, 6));
  }
  for (let i = 0; i < 8; i += 1) {
    const a = ((i + 0.5) / 8) * TAU;
    wires.push(thread([cos(a) * 0.2, 0.62, sin(a) * 0.2], [cos(a) * 0.2, 0.9, sin(a) * 0.2], 3.2, 8));
  }
  wires.push({ width: 3, points: Array.from({ length: 61 }, (_, i) => [cos((i / 60) * TAU) * 0.34, 0.76, sin((i / 60) * TAU) * 0.34]) });
  return {
    camera: view([0.2, 0.5, 6.4]),
    light: studio(),
    parts: [
      part(cut(tower, union(box(0.02, 0.2, 0.3, 0.05, 0.09, 0.2, 0.02), box(-0.04, -0.34, 0.3, 0.05, 0.09, 0.2, 0.02), box(0.0, -0.98, 0.4, 0.09, 0.17, 0.2, 0.03))), { c: [0, -0.3, 0], r: 1.08, shine: 0.3, hatch: around(38, 0.5) }),
      part(roof, { c: [0, 1.14, 0], r: 0.38, shine: 0.7, hatch: around(48, 0.4) }),
      part(rocks, { c: [0, -1.4, 0.1], r: 1.2, step: 0.6, shine: 0.05, hatch: (x, y, z) => [30 * (y + 0.5 * x + 0.08 * sin(6 * x)), 0] }),
      part(slab([[0.13, 0.7], [0.13, 0.84], [1.75, 1.12], [1.75, 0.42]], 0.02, 0.005), { c: [0.9, 0.77, 0], r: 0.95, gap: true }),
      part(slab([[-0.13, 0.7], [-0.13, 0.84], [-1.55, 1.08], [-1.55, 0.46]], 0.02, 0.005), { c: [-0.82, 0.77, 0], r: 0.88, gap: true }),
    ],
    wires,
  };
};

/** A lifebelt with one part missing. */
export const lifebelt = () => {
  const pose = { turn: [-8, 24, 0] };
  const [R, r] = [0.86, 0.29];
  const arc = (from, to) => (x, y, z) => {
    let a = atan2(y, x) - rad((from + to) / 2);
    a -= TAU * round(a / TAU);
    return max(hypot(hypot(x, y) - R, z) - r, (abs(a) - rad((to - from) / 2)) * hypot(x, y)) * 0.95;
  };
  const wrap = (mid) => (x, y, z) => {
    let a = atan2(y, x) - rad(mid);
    a -= TAU * round(a / TAU);
    return max(hypot(hypot(x, y) - R, z) - r - 0.022, (abs(a) - rad(9)) * hypot(x, y)) * 0.95;
  };
  const lines = (x, y) => [22 * atan2(y, x), x < 0 && abs(y) < 0.004 ? 1 : 0];
  const parts = [];
  for (let i = 0; i < 4; i += 1) {
    parts.push(part(arc(45 + 90 * i + 9.4, 135 + 90 * i - 9.4), { ...pose, r: 1.18, gap: i === 3, group: `arc${i}`, shine: 0.6, gloss: 14, hatch: lines }));
    parts.push(part(wrap(45 + 90 * i), { ...pose, r: 1.2, group: `wrap${i}`, albedo: 0.35, shine: 0.6, hatch: lines }));
  }
  const rope = [];
  for (let i = 0; i < 4; i += 1) {
    const pts = [];
    for (let k = 0; k <= 10; k += 1) {
      const a = rad(45 + 90 * i + 9 * k);
      const d = R + r + 0.03 + 0.12 * sin((k / 10) * PI);
      pts.push([cos(a) * d, sin(a) * d, 0.04]);
    }
    rope.push(strand(pts, 5.4, 6));
  }
  return { camera: view([0, 0.4, 6.2]), light: studio(), parts, wires: move(rope, pose) };
};

/** A speaking trumpet without its mouthpiece. */
export const megaphone = () => {
  const pose = { turn: [0, -28, 66] };
  const cone = turned([[0.01, 1.02], [0.12, 1.02], [0.15, 0.98], [0.13, 0.92], [0.18, 0.5], [0.27, -0.1], [0.44, -0.66], [0.64, -0.98], [0.7, -1.04], [0.72, -1.02], [0.7, -0.98], [0.6, -0.88], [0.4, -0.6], [0.24, -0.1], [0.14, 0.5], [0.01, 0.5]]);
  const mouth = turned([[0.01, 1.06], [0.09, 1.06], [0.09, 1.2], [0.14, 1.3], [0.24, 1.38], [0.25, 1.42], [0.2, 1.43], [0.01, 1.4]]);
  const grip = blend(0.03, tube(curve([[-0.17, 0.5, 0], [-0.36, 0.5, 0], [-0.46, 0.36, 0], [-0.48, 0.1, 0], [-0.42, -0.1, 0], [-0.28, -0.12, 0]], 8), 0.04));
  return {
    camera: view([-0.5, 0.9, 6.2]),
    light: studio(),
    parts: [
      part(cone, { ...pose, c: [0, 0, 0], r: 1.28, shine: 0.95, fold: 0.03, hatch: around(38, 0.35) }),
      part(union(torus(0, 0.48, 0, 0.19, 0.022, "y"), torus(0, -0.12, 0, 0.285, 0.022, "y")), { ...pose, c: [0, 0.18, 0], r: 0.5, shine: 1, hatch: around(60, 0.3) }),
      part(grip, { ...pose, c: [-0.34, 0.2, 0], r: 0.5, shine: 0.9, hatch: along(1, 46) }),
      part(mouth, { ...pose, c: [0, 1.24, 0], r: 0.34, gap: true }),
    ],
  };
};

/** Stacks of coins. One coin is only its shape. */
export const coins = () => {
  const coin = turned([[0.01, 0.05], [0.33, 0.05], [0.35, 0.065], [0.41, 0.065], [0.43, 0.045], [0.43, -0.045], [0.41, -0.065], [0.01, -0.06]], 4);
  const parts = [];
  const lines = (x, y, z, n) => (abs(n[1]) > 0.6 ? [40 * hypot(x, z), 1] : [22 * atan2(z, x), 0]);
  const stack = (x, z, count, gone) => {
    for (let i = 0; i < count; i += 1) {
      const wobble = [0.02 * sin(i * 2.3 + x * 5), 0.02 * cos(i * 1.7 + z * 3)];
      parts.push(part(coin, { at: [x + wobble[0], -0.9 + i * 0.133, z + wobble[1]], turn: [0, i * 11, 0], r: 0.46, gap: i === gone, group: `c${x}${i}`, shine: 0.7, gloss: 14, hatch: lines }));
    }
  };
  stack(-0.95, 0, 5, -1);
  stack(0, -0.12, 12, 8);
  stack(0.94, 0.05, 8, -1);
  parts.push(part(coin, { at: [0.55, -0.9, 0.85], turn: [0, 0, 0], r: 0.46, group: "loose", shine: 0.7, hatch: lines }));
  parts.push(part(coin, { at: [-0.42, -0.72, 0.72], turn: [52, 18, 0], r: 0.46, group: "leaning", shine: 0.9, hatch: lines }));
  return { camera: view([0.3, 1.7, 6]), light: studio(), parts };
};

/** A padlock without its shackle. */
export const padlock = () => {
  const outline = curve([[-0.72, 0.42], [0, 0.46], [0.72, 0.42], [0.78, 0.0], [0.7, -0.5], [0.42, -0.88], [0, -1.04], [-0.42, -0.88], [-0.7, -0.5], [-0.78, 0.0]], 8, true);
  const body = slab(outline, 0.25, 0.07);
  const inner = slab(outline.map(([x, y]) => [x * 0.86, (y + 0.24) * 0.86 - 0.24]), 0.275, 0.02);
  const plate = slab(curve([[0, 0.14], [0.13, 0.08], [0.17, -0.08], [0.1, -0.24], [0.13, -0.5], [0, -0.58], [-0.13, -0.5], [-0.1, -0.24], [-0.17, -0.08], [-0.13, 0.08]], 6, true), 0.3, 0.015);
  const hole = union(rod([0, -0.08, 0], [0, -0.08, 1], 0.062), box(0, -0.25, 0.5, 0.03, 0.17, 0.5, 0.01));
  const shackle = tube(curve([[-0.44, 0.3, 0], [-0.44, 0.8, 0], [-0.4, 1.08, 0], [-0.22, 1.28, 0], [0, 1.34, 0], [0.22, 1.28, 0], [0.4, 1.08, 0], [0.44, 0.8, 0], [0.44, 0.3, 0]], 8), 0.115);
  const rivets = [];
  for (const [x, y] of [[-0.56, 0.24], [0.56, 0.24], [-0.5, -0.5], [0.5, -0.5]]) rivets.push(sphere(x, y, 0.26, 0.06));
  return {
    camera: view([-1.8, 0.9, 5.9]),
    light: studio({ from: [-0.55, 0.65, 0.7] }),
    parts: [
      part(body, { c: [0, -0.3, 0], r: 1.12, step: 0.85, shine: 0.6, hatch: faces(38, "y") }),
      part(inner, { c: [0, -0.3, 0], r: 1.0, step: 0.85, shine: 0.7, gloss: 14, hatch: faces(38, "d") }),
      part(cut(plate, hole), { c: [0, -0.2, 0.2], r: 0.56, step: 0.8, shine: 0.9, hatch: faces(52, "y") }),
      part(union(...rivets), { c: [0, -0.12, 0.26], r: 0.8, shine: 1, hatch: disc(60), edge: 0 }),
      part(shackle, { c: [0, 0.85, 0], r: 0.82, gap: true }),
    ],
  };
};

/** A row of dominoes. One of them is only its shape. */
export const dominoes = () => {
  const pips = { 1: [[0, 0]], 2: [[-1, 1], [1, -1]], 3: [[-1, 1], [0, 0], [1, -1]], 4: [[-1, 1], [1, 1], [-1, -1], [1, -1]], 5: [[-1, 1], [1, 1], [0, 0], [-1, -1], [1, -1]], 6: [[-1, 1], [-1, 0], [-1, -1], [1, 1], [1, 0], [1, -1]] };
  const parts = [];
  [[4, 2, 62], [6, 3, 47], [5, 1, 30], [3, 6, 0], [2, 5, 0], [1, 4, 0]].forEach(([a, b, fall], i) => {
    const holes = [];
    for (const [n, y] of [[a, 0.26], [b, -0.26]]) for (const [px, py] of pips[n]) holes.push(sphere(px * 0.125, y + py * 0.13, 0.105, 0.052));
    const stone = cut(cut(box(0, 0, 0, 0.27, 0.54, 0.075, 0.04), union(...holes)), box(0, 0, 0.09, 0.21, 0.009, 0.03, 0.002));
    const z = 1.45 - i * 0.62;
    // A falling stone turns about its lower front edge.
    const f = rad(fall);
    const at = [0, -0.6 + 0.54 * cos(f) + 0.075 * sin(f), z + 0.54 * sin(f) - 0.075 * cos(f) + 0.075];
    parts.push(part(stone, { at, turn: [fall, 0, 0], r: 0.64, step: 0.8, gap: i === 3, group: `d${i}`, shine: 0.6, gloss: 16, hatch: faces(44, "y") }));
  });
  return { camera: view([3.3, 1.9, 4.8], [0, -0.1, 0.2]), light: studio({ from: [0.3, 0.8, 0.75], back: [-0.8, 0.2, -0.3] }), parts };
};

/** A traffic signal with one lamp missing. */
export const signals = () => {
  const parts = [
    part(box(0, 0.24, 0, 0.42, 1.12, 0.26, 0.09), { c: [0, 0.24, 0], r: 1.24, shine: 0.4, hatch: faces(38, "y") }),
    part(turned([[0.01, -0.86], [0.12, -0.86], [0.2, -0.94], [0.12, -1.0], [0.09, -1.05], [0.09, -1.62], [0.16, -1.68], [0.24, -1.76], [0.01, -1.76]]), { c: [0, -1.3, 0], r: 0.54, shine: 0.7 }),
    part(turned([[0.01, 1.62], [0.05, 1.58], [0.1, 1.48], [0.06, 1.42], [0.26, 1.38], [0.36, 1.33], [0.01, 1.32]]), { c: [0, 1.46, 0], r: 0.4, shine: 0.8 }),
  ];
  [0.96, 0.24, -0.48].forEach((y, i) => {
    const hood = (x, py, z) => max(abs(hypot(x, py - y) - 0.305) - 0.018, z - 0.68 + 0.3 * max(0, (y + 0.3 - py) / 0.6) * 1.1, 0.2 - z, y - 0.14 - py);
    parts.push(part(hood, { c: [0, y, 0.4], r: 0.46, step: 0.75, group: `hood${i}`, shine: 0.5, fold: 0.03, hatch: (x, py, z) => [38 * z, 0] }));
    parts.push(part(torus(0, y, 0.27, 0.285, 0.03), { c: [0, y, 0.27], r: 0.33, group: `rim${i}`, shine: 0.9, hatch: (x, py) => [14 * atan2(py - y, x), x < 0 && abs(py - y) < 0.01 ? 1 : 0] }));
    parts.push(part(ellipsoid(0, y, 0.26, 0.262, 0.262, 0.09), { c: [0, y, 0.26], r: 0.28, group: `lamp${i}`, gap: i === 1, shine: 1, gloss: 18, albedo: 0.6, hatch: (x, py) => [44 * hypot(x, py - y), 0] }));
  });
  return { camera: view([-2.2, 0.5, 6]), light: studio({ from: [-0.5, 0.65, 0.8] }), parts };
};

/** An alarm clock with one of its two bells missing. */
export const alarm = () => {
  const pose = { turn: [0, -18, 0] };
  const drum = turned([[0.01, 0.2], [0.78, 0.2], [0.8, 0.26], [0.88, 0.28], [0.92, 0.22], [0.9, 0.14], [0.9, -0.22], [0.82, -0.32], [0.01, -0.34]]);
  const face = (x, y, z) => drum(x, z, -y);
  const bell = turned([[0.01, 0.3], [0.07, 0.3], [0.08, 0.25], [0.05, 0.22], [0.2, 0.19], [0.34, 0.09], [0.4, -0.06], [0.41, -0.12], [0.37, -0.12], [0.3, 0.02], [0.01, 0.12]]);
  const at = (s) => ({ at: [s * 0.52, 0.98, 0], turn: [0, 0, -s * 30] });
  const nest = (local) => {
    // Bells sit on the clock, which is itself turned.
    const a = rad(-18);
    const [x, y, z] = local.at;
    return { at: [x * cos(a) + z * sin(a), y, -x * sin(a) + z * cos(a)], turn: [0, -18, local.turn[2]] };
  };
  const hand = (l, w) => slab([[0, l], [w, l * 0.3], [w * 0.6, -0.14], [-w * 0.6, -0.14], [-w, l * 0.3]], 0.012, 0.004);
  const dial = [];
  for (let i = 0; i < 60; i += 1) {
    const a = (i / 60) * TAU;
    const big = i % 5 === 0;
    dial.push(thread([cos(a) * (big ? 0.58 : 0.66), sin(a) * (big ? 0.58 : 0.66), 0.215], [cos(a) * 0.71, sin(a) * 0.71, 0.215], big ? 5.6 : 1.8, 8));
  }
  const lift = (s) => (x, y, z) => s(x, y, z - 0.24);
  return {
    camera: view([0, 0.5, 6.2], [0, 0.1, 0]),
    light: studio(),
    parts: [
      part(face, { ...pose, r: 1.0, shine: 0.8, hatch: (x, y, z) => [38 * (hypot(x, y) - 0.7 * z), 0] }),
      part(bell, { ...nest(at(-1)), c: [0, 0.08, 0], r: 0.46, shine: 1, hatch: around(48, 0.4) }),
      part(bell, { ...nest(at(1)), c: [0, 0.08, 0], r: 0.46, gap: true }),
      part(blend(0.02, rod([0, 0.86, 0], [0, 1.2, 0], 0.03), ellipsoid(0, 1.24, 0, 0.1, 0.07, 0.07)), { ...pose, c: [0, 1.05, 0], r: 0.3, shine: 0.9, hatch: along(1, 60) }),
      part(union(...[-1, 1].map((s) => blend(0.03, capsule(s * 0.5, -0.72, 0, s * 0.68, -1.06, 0, 0.055, 0.04), sphere(s * 0.7, -1.09, 0, 0.075)))), { ...pose, c: [0, -0.9, 0], r: 0.85, shine: 0.9, hatch: along(1, 50) }),
      part(lift(hand(0.36, 0.055)), { turn: [0, -18, -90], c: [0, 0.1, 0.24], r: 0.34, albedo: 0.15, shine: 0.2, hatch: along(1, 60) }),
      part(lift(hand(0.6, 0.045)), { turn: [0, -18, 0], c: [0, 0.2, 0.24], r: 0.48, albedo: 0.15, shine: 0.2, hatch: along(1, 60) }),
      part(sphere(0, 0, 0.25, 0.05), { ...pose, c: [0, 0, 0.25], r: 0.06, shine: 1, hatch: disc(70) }),
    ],
    wires: move([...dial, ring(0.73, 0.215, 1.6)], pose),
  };
};

/** Opera glasses with one lens missing. */
export const opera = () => {
  const pose = { turn: [16, -26, 0] };
  const tubeOf = turned([[0.01, 0.62], [0.44, 0.62], [0.46, 0.66], [0.5, 0.64], [0.5, 0.52], [0.46, 0.48], [0.42, 0.1], [0.32, -0.3], [0.27, -0.42], [0.31, -0.46], [0.31, -0.6], [0.26, -0.64], [0.01, -0.64]]);
  const barrel = (s) => (x, y, z) => tubeOf(x - s * 0.56, z, -y);
  const lens = (s) => (x, y, z) => max(hypot(x - s * 0.56, y) - 0.425, abs(z - 0.63) - 0.016);
  const bridges = blend(0.03, box(0, 0.02, 0.2, 0.34, 0.045, 0.05, 0.02), box(0, 0.02, -0.36, 0.36, 0.045, 0.05, 0.02), rod([0, 0.02, -0.44], [0, 0.02, 0.32], 0.055));
  const wheel = (x, y, z) => max(hypot(x, y - 0.02) - 0.15 - 0.008 * cos(22 * atan2(y - 0.02, x)), abs(z + 0.1) - 0.06) * 0.8;
  const stick = turned([[0.01, -0.28], [0.055, -0.3], [0.05, -0.5], [0.08, -0.56], [0.05, -0.62], [0.055, -1.5], [0.085, -1.58], [0.06, -1.7], [0.01, -1.72]]);
  return {
    camera: view([0, 0.5, 6.2]),
    light: studio({ from: [-0.6, 0.65, 0.65] }),
    parts: [
      ...[-1, 1].map((s) => part(barrel(s), { ...pose, c: [s * 0.56, 0, 0], r: 0.86, group: `b${s}`, shine: 0.9, hatch: (x, y, z) => [38 * (z - 0.5 * hypot(x - s * 0.56, y)), 0] })),
      part(bridges, { ...pose, r: 0.62, shine: 0.9, hatch: along(0, 50) }),
      part(wheel, { ...pose, c: [0, 0, -0.1], r: 0.18, shine: 1, hatch: along(1, 60) }),
      part((x, y, z) => stick(x + 0.98, y + 0.1, z), { ...pose, c: [-0.98, -1.1, 0], r: 0.76, shine: 0.9 }),
      part(lens(-1), { ...pose, c: [-0.56, 0, 0.63], r: 0.44, albedo: 0.35, shine: 0.6, hatch: (x, y) => [44 * (x + y) * 0.7, 0], shade: (x, y) => 0.3 + 1.1 * max(0, sin((x + 0.9 * y) * 5 + 0.6)) ** 4 }),
      part(lens(1), { ...pose, c: [0.56, 0, 0.63], r: 0.44, gap: true }),
    ],
  };
};

/** A ring box, open. The ring is only its shape. */
export const ringbox = () => {
  const lower = cut(box(0, -0.5, 0, 0.82, 0.34, 0.68, 0.09), box(0, -0.12, 0, 0.7, 0.16, 0.56, 0.05));
  const cushion = blend(0.05, box(0, -0.32, 0.27, 0.68, 0.16, 0.25, 0.09), box(0, -0.32, -0.27, 0.68, 0.16, 0.25, 0.09));
  const lid = cut(box(0, 0.68, 0, 0.82, 0.68, 0.24, 0.1), box(0, 0.7, 0.26, 0.68, 0.55, 0.28, 0.07));
  const gem = (x, y, z) => {
    const h = y - 0.56;
    const r = hypot(x, z);
    return max(r * 0.75 + (h < 0 ? -h * 0.72 : h * 1.5) - 0.17, h - 0.075, -0.24 - h) * 0.7;
  };
  const band = blend(0.02, torus(0, 0.02, 0, 0.36, 0.048), capsule(-0.09, 0.36, 0, -0.13, 0.52, 0, 0.026), capsule(0.09, 0.36, 0, 0.13, 0.52, 0, 0.026));
  return {
    camera: view([-1.6, 2.0, 5.6]),
    light: studio({ from: [-0.5, 0.75, 0.6] }),
    parts: [
      part(lower, { c: [0, -0.5, 0], r: 1.14, step: 0.85, shine: 0.35, hatch: faces(38, "y") }),
      part(cushion, { c: [0, -0.32, 0], r: 0.9, shine: 0.15, hatch: (x, y, z) => [40 * (z + 0.6 * y), z > 0 ? 0 : 1] }),
      part(lid, { at: [0, -0.2, -0.72], turn: [-14, 0, 0], c: [0, 0.68, 0], r: 1.12, step: 0.85, shine: 0.35, hatch: faces(38, "y") }),
      part(union(gem, band), { at: [0, 0.02, 0], turn: [0, 18, 0], c: [0, 0.2, 0], r: 0.72, step: 0.8, gap: true }),
    ],
  };
};

/** A terracotta pot. The plant is only its shape. */
export const plant = () => {
  const pot = turned([[0.01, -0.16], [0.5, -0.16], [0.54, -0.08], [0.6, -0.04], [0.66, -0.06], [0.67, -0.12], [0.65, -0.28], [0.58, -0.32], [0.54, -0.36], [0.4, -1.1], [0.37, -1.14], [0.01, -1.14]]);
  const dish = turned([[0.01, -1.12], [0.5, -1.12], [0.62, -1.05], [0.65, -1.05], [0.63, -1.14], [0.52, -1.22], [0.01, -1.22]]);
  const leaf = (at, turn, l, w) => {
    const s = slab(curve([[0, 0], [w * 0.7, l * 0.25], [w, l * 0.5], [w * 0.62, l * 0.8], [0, l], [-w * 0.62, l * 0.8], [-w, l * 0.5], [-w * 0.7, l * 0.25]], 5, true), 0.02, 0.01);
    const t = [rad(turn[0]), rad(turn[1])];
    return (x, y, z) => {
      const [px, py, pz] = [x - at[0], y - at[1], z - at[2]];
      const a = cos(t[0]) * px + sin(t[0]) * py;
      const b = -sin(t[0]) * px + cos(t[0]) * py;
      return s(a * cos(t[1]) - pz * sin(t[1]), b, a * sin(t[1]) + pz * cos(t[1]));
    };
  };
  const stem = tube(curve([[0, -0.2, 0], [0.03, 0.2, 0], [-0.03, 0.6, 0], [0.02, 1.0, 0], [0.0, 1.18, 0]], 8), (t) => 0.042 - 0.02 * t);
  const leaves = union(stem, leaf([0.02, 0.18, 0], [-62, 14], 0.72, 0.2), leaf([-0.01, 0.34, 0], [60, -14], 0.76, 0.21), leaf([-0.02, 0.62, 0], [-48, -10], 0.62, 0.18), leaf([0, 0.76, 0], [46, 12], 0.58, 0.17), leaf([0.01, 1.05, 0], [-14, 0], 0.46, 0.13), leaf([0.0, 1.02, 0], [26, 0], 0.36, 0.1));
  const soil = (x, y, z) => max(abs(y + 0.17) - 0.03 - 0.018 * sin(17 * x) * cos(15 * z), hypot(x, z) - 0.53) * 0.7;
  return {
    camera: view([0.2, 1.5, 6.2]),
    light: studio(),
    parts: [
      part(pot, { c: [0, -0.62, 0], r: 0.84, shine: 0.15, fold: 0.03, hatch: around(38, 0.45) }),
      part(dish, { c: [0, -1.14, 0], r: 0.68, shine: 0.2, hatch: around(40, 0.6) }),
      part(soil, { c: [0, -0.17, 0], r: 0.56, step: 0.7, albedo: 0.35, shine: 0, hatch: (x, y, z) => [40 * z, 0], edge: 0 }),
      part(leaves, { c: [0, 0.6, 0], r: 1.1, step: 0.85, gap: true }),
    ],
  };
};

/** A crown with its largest stone missing. */
export const crown = () => {
  const band = turned([[0.86, -0.34], [0.94, -0.36], [0.97, -0.4], [0.95, -0.46], [0.92, -0.5], [0.92, -0.78], [0.95, -0.82], [0.98, -0.88], [0.95, -0.94], [0.86, -0.95], [0.86, -0.34]], 4);
  const wall = (x, y, z) => {
    const r = hypot(x, z);
    return max(abs(r - 0.92) - 0.045, y + 0.36, -0.94 - y) * 0.95;
  };
  const rims = union(torus(0, -0.38, 0, 0.94, 0.05, "y"), torus(0, -0.92, 0, 0.95, 0.055, "y"));
  const spikes = [];
  const small = [];
  for (let i = 0; i < 8; i += 1) {
    const a = rad(90 + i * 45);
    const [c, s] = [cos(a), sin(a)];
    const big = i % 2 === 0;
    const t = big ? 0.24 : 0.02;
    spikes.push(big
      ? blend(0.04, capsule(c * 0.93, -0.36, s * 0.93, c * 0.96, t - 0.1, s * 0.96, 0.07, 0.04), sphere(c * 0.97, t, s * 0.97, 0.09), sphere(c * 0.96 - s * 0.13, t - 0.13, s * 0.96 + c * 0.13, 0.075), sphere(c * 0.96 + s * 0.13, t - 0.13, s * 0.96 - c * 0.13, 0.075))
      : blend(0.04, capsule(c * 0.93, -0.36, s * 0.93, c * 0.95, t - 0.1, s * 0.95, 0.05, 0.03), sphere(c * 0.96, t - 0.02, s * 0.96, 0.075)));
    if (i !== 0) small.push(ellipsoid(c * 0.965, -0.65, s * 0.965, 0.1, 0.12, 0.1));
  }
  for (let i = 0; i < 24; i += 1) {
    if (i % 3 === 0) continue;
    const a = rad(90 + i * 15);
    small.push(sphere(cos(a) * 0.965, -0.65, sin(a) * 0.965, 0.045));
  }
  const arch = (d) => {
    const [c, s] = [cos(rad(d)), sin(rad(d))];
    return tube(curve([[0.94, 0.16], [0.98, 0.46], [0.84, 0.74], [0.5, 0.84], [0.2, 0.74], [0, 0.66], [-0.2, 0.74], [-0.5, 0.84], [-0.84, 0.74], [-0.98, 0.46], [-0.94, 0.16]], 7).map(([r, y]) => [r * c, y, r * s]), 0.05);
  };
  const cap = turned([[0.01, 0.56], [0.3, 0.54], [0.62, 0.42], [0.84, 0.16], [0.88, -0.1], [0.86, -0.4], [0.01, -0.42]]);
  return {
    camera: view([0.35, 1.3, 6.2]),
    light: studio(),
    parts: [
      part(wall, { c: [0, -0.65, 0], r: 1.05, shine: 0.9, hatch: along(1, 40) }),
      part(rims, { c: [0, -0.65, 0], r: 1.08, shine: 1, hatch: around(60, 0.3) }),
      part(union(...spikes), { c: [0, -0.1, 0], r: 1.14, shine: 1, gloss: 14, hatch: along(1, 50) }),
      part(union(...small), { c: [0, -0.65, 0], r: 1.08, shine: 1.1, gloss: 12, hatch: around(66, 0.1), edge: 0 }),
      part(union(arch(90), arch(0)), { c: [0, 0.5, 0], r: 1.12, shine: 0.95, hatch: along(1, 44) }),
      part(cap, { c: [0, 0.05, 0], r: 0.98, albedo: 0.45, shine: 0.1, hatch: (x, y, z) => [15 * atan2(z, x), x < 0 && abs(z) < 0.004 ? 1 : 0] }),
      part(blend(0.02, sphere(0, 0.86, 0, 0.15), box(0, 1.16, 0, 0.035, 0.16, 0.03, 0.01), box(0, 1.19, 0, 0.11, 0.035, 0.03, 0.01)), { c: [0, 1.0, 0], r: 0.36, shine: 1, hatch: around(56, 0.2) }),
      part(ellipsoid(0, -0.65, 0.98, 0.2, 0.225, 0.12), { c: [0, -0.65, 0.98], r: 0.24, gap: true }),
    ],
  };
};
