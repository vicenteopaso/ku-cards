import { blend, box, capsule, curve, cut, ellipsoid, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { along, around, disc, faces, part, rad, ring, strand, studio, TAU, thread, turned, view } from "./kit.mjs";

const { abs, atan2, cos, hypot, max, min, sin } = Math;

/** A candlestick telephone. Nothing hangs on its hook. */
export const telephone = () => {
  const base = turned([[0.01, -0.78], [0.18, -0.78], [0.24, -0.86], [0.42, -0.98], [0.6, -1.06], [0.68, -1.12], [0.7, -1.18], [0.66, -1.2], [0.69, -1.24], [0.7, -1.3], [0.01, -1.3]]);
  const stem = turned([[0.01, 0.72], [0.12, 0.72], [0.16, 0.66], [0.11, 0.6], [0.1, 0.4], [0.13, 0.33], [0.1, 0.26], [0.095, -0.3], [0.14, -0.4], [0.12, -0.5], [0.16, -0.66], [0.22, -0.8], [0.01, -0.82]]);
  const horn = turned([[0.01, -0.3], [0.16, -0.3], [0.2, -0.24], [0.2, -0.06], [0.12, 0.0], [0.13, 0.1], [0.22, 0.22], [0.35, 0.33], [0.37, 0.36], [0.34, 0.37], [0.2, 0.26], [0.09, 0.14], [0.01, 0.13]]);
  const receiver = turned([[0.01, 0.52], [0.07, 0.52], [0.1, 0.46], [0.09, 0.38], [0.11, 0.3], [0.105, -0.1], [0.12, -0.2], [0.2, -0.32], [0.25, -0.4], [0.25, -0.46], [0.2, -0.49], [0.01, -0.49]]);
  return {
    camera: view([-1.5, 1.0, 6], [0, -0.2, 0]),
    light: studio(),
    parts: [
      part(base, { c: [0, -1.04, 0], r: 0.78, shine: 0.9 }),
      part(stem, { c: [0, -0.05, 0], r: 0.82, shine: 0.9 }),
      part(horn, { at: [0.05, 0.98, 0.12], turn: [62, -28, 0], r: 0.52, shine: 0.9, hatch: around(40, 0.3) }),
      part(blend(0.03, tube(curve([[0, 0.45, 0], [-0.25, 0.46, 0], [-0.42, 0.5, 0], [-0.5, 0.58, 0]], 8), 0.035), torus(-0.62, 0.62, 0, 0.12, 0.032, "y")), { c: [-0.35, 0.55, 0], r: 0.48, shine: 0.9, hatch: along(0, 44) }),
      part(receiver, { at: [-0.62, 0.3, 0], turn: [0, 0, -4], r: 0.56, gap: true }),
    ],
    wires: [strand([[0.1, -1.2, -0.62], [0.7, -1.3, -0.5], [1.1, -1.22, -0.1], [1.0, -1.3, 0.35], [1.35, -1.32, 0.6]], 5)],
  };
};

/** Three gears that should turn together. */
export const gears = () => {
  const gear = (R, teeth, shift) => (x, y, z) => {
    const r = hypot(x, y);
    const a = atan2(y, x) + shift;
    const tooth = max(-1, min(1, 2.4 * cos(a * teeth)));
    const rim = (r - R - 0.062 * tooth) * 0.8;
    const holes = 5;
    const b = ((a / TAU) * holes - Math.round((a / TAU) * holes)) * (TAU / holes);
    const hole = hypot(r * cos(b) - R * 0.56, r * sin(b)) - R * 0.23;
    const flat = abs(z) - (r > R * 0.84 || r < R * 0.26 ? 0.14 : 0.075);
    const q = max(rim, -hole, 0.1 - r);
    return hypot(max(q + 0.012, 0), max(flat + 0.012, 0)) + min(max(q, flat) + 0.012, 0) - 0.012;
  };
  const lines = (per) => (x, y, z, n) => (abs(n[2]) > 0.6 ? [per * hypot(x, y), hypot(x, y) > 0 ? 0 : 1] : [44 * z, 1]);
  const put = (at, R, teeth, shift, o = {}) => part(gear(R, teeth, shift), { at, r: R + 0.24, step: 0.6, hatch: lines(36), shine: 0.7, ...o });
  const [A, B, C] = [[-0.76, -0.02, 0], [0.4, 0.56, 0], [0.36, -0.66, 0]];
  return {
    camera: view([-2.2, 1.3, 5.6]),
    light: studio({ from: [-0.45, 0.7, 0.75] }),
    parts: [put(A, 0.78, 18, 0), put(B, 0.5, 12, rad(15)), put(C, 0.5, 12, rad(4), { gap: true }), part(union(rod([-0.76, -0.02, -0.3], [-0.76, -0.02, 0.24], 0.085), rod([0.4, 0.56, -0.3], [0.4, 0.56, 0.24], 0.085)), { c: [-0.2, 0.25, 0], r: 0.95, hatch: disc(44), shine: 0.9 })],
  };
};

/** A shelf of old books with one volume missing. */
export const books = () => {
  const parts = [part(box(0, -0.86, 0, 1.62, 0.07, 0.52, 0.02), { r: 1.9, c: [0, -0.86, 0], hatch: faces(34, "y", { grain: 0.02 }), shine: 0.2 })];
  let x = -1.42;
  [[0.2, 1.5], [0.28, 1.72], [0.2, 1.36], [0.3, 1.62], [0.24, 1.78], [0.3, 1.5], [0.22, 1.66], [0.3, 1.4]].forEach(([w, h], i) => {
    const c = [x + w / 2, -0.79 + h / 2, 0];
    x += w + 0.03;
    const spine = (px, py, pz) => {
      // A spine is rounded: the front of the box bulges.
      const bulge = 0.07 * (1 - (2 * (px - c[0])) ** 2 / (w * w));
      return box(c[0], c[1], 0, w / 2, h / 2, 0.42, 0.02)(px, py, pz - max(0, bulge) * (pz > 0 ? 1 : 0)) * 0.9;
    };
    const r = hypot(h / 2, 0.55, w / 2);
    if (i === 3) {
      parts.push(part(spine, { c, r, gap: true, step: 0.8 }));
      return;
    }
    parts.push(part(spine, { c, r, step: 0.8, group: `book${i}`, hatch: faces(38, i % 2 ? "x" : "y"), shine: 0.35, albedo: [1, 0.75, 1, 1, 0.9, 0.7, 1, 0.85][i] }));
    for (const f of i % 3 === 0 ? [0.3, -0.05, -0.32] : [0.34, 0.24, -0.34]) {
      parts.push(part((px, py, pz) => spine(px, py, pz - 0.022) + (abs(py - c[1] - f * h) < 0.03 ? 0 : (abs(py - c[1] - f * h) - 0.03) * 0.95), { c: [c[0], c[1] + f * h, 0.2], r: 0.42, step: 0.6, hatch: faces(60, "x"), shine: 0.9, group: `band${i}${f}` }));
    }
  });
  return { camera: view([1.5, 1.0, 6.2], [0, 0, 0]), light: studio({ from: [-0.5, 0.65, 0.8] }), parts };
};

const link = (L, R, r) => (x, y, z) => hypot(hypot(max(abs(x) - L, 0), y) - R, z) - r;

/** A chain with one link missing. */
export const chain = () => {
  const parts = [];
  const lines = (x, y, z) => [30 * (abs(x) > 0.24 ? Math.sign(x) * (0.24 + 0.2 * abs(atan2(y, abs(x) - 0.24)) * 0 + abs(x) - 0.24) : x) + 9 * atan2(y, abs(x) + 0.001) * 0, y > 0 ? 0 : 1];
  for (let i = 0; i < 5; i += 1) {
    const x = (i - 2) * 0.8;
    const y = 0.12 * (i - 2) ** 2 - 0.2;
    const slope = Math.atan2(0.24 * (i - 2), 0.8);
    parts.push(part(link(0.24, 0.24, 0.088), { at: [x, y, 0], turn: [i % 2 ? 78 : 12, 0, (slope * 180) / Math.PI], r: 0.6, gap: i === 2, group: `link${i}`, hatch: lines, shine: 0.95, gloss: 16 }));
  }
  return { camera: view([-0.9, 1.0, 6.2], [0, 0.2, 0]), light: studio({ from: [-0.5, 0.75, 0.6] }), parts };
};

/** An hourglass. The frame and the glass are there, the sand is not. */
export const hourglass = () => {
  const plate = (y, s) => turned([[0.01, 0.1], [0.62, 0.1], [0.7, 0.07], [0.7, 0.03], [0.76, 0.0], [0.78, -0.05], [0.74, -0.1], [0.01, -0.1]].map(([r, h]) => [r, y + s * h]).sort((a, b) => 0));
  const post = turned([[0.01, 1.02], [0.05, 1.02], [0.07, 0.9], [0.045, 0.8], [0.075, 0.55], [0.05, 0.3], [0.045, 0.1], [0.085, 0.0], [0.045, -0.1], [0.05, -0.3], [0.075, -0.55], [0.045, -0.8], [0.07, -0.9], [0.05, -1.02], [0.01, -1.02]]);
  const glass = curve([[0.42, 0.98], [0.47, 0.86], [0.46, 0.62], [0.36, 0.34], [0.16, 0.12], [0.055, 0.0], [0.16, -0.12], [0.36, -0.34], [0.46, -0.62], [0.47, -0.86], [0.42, -0.98]], 10);
  const wires = [1, -1].map((s) => ({ width: 4.6, points: glass.map(([r, y]) => [s * r, y, 0]) }));
  wires.push({ width: 2.6, points: glass.slice(12, 40).map(([r, y]) => [-0.72 * r, y, 0.3 * r]) }, { width: 2.6, points: glass.slice(62, 90).map(([r, y]) => [-0.72 * r, y, 0.3 * r]) });
  const parts = [
    part(plate(1.1, 1), { c: [0, 1.1, 0], r: 0.84, shine: 0.7 }),
    part(plate(-1.1, -1), { c: [0, -1.1, 0], r: 0.84, shine: 0.7 }),
    part(turned([[0.005, 0.3], [0.2, 0.32], [0.33, 0.34], [0.32, 0.3], [0.14, 0.1], [0.04, 0.02], [0.022, 0.0], [0.02, -0.4], [0.03, -0.52], [0.2, -0.7], [0.38, -0.82], [0.43, -0.9], [0.4, -0.985], [0.005, -0.985]]), { c: [0, -0.33, 0], r: 0.86, gap: true }),
  ];
  for (const a of [35, 155, 275]) parts.push(part(post, { at: [cos(rad(a)) * 0.6, 0, sin(rad(a)) * 0.6], r: 1.06, shine: 0.7, hatch: around(40, 0.5) }));
  return { camera: view([0.3, 1.5, 6.4]), light: studio(), parts, wires };
};

/** An old brass light switch without its lever. */
export const lightswitch = () => {
  const face = turned([[0.01, 0.12], [0.3, 0.12], [0.34, 0.09], [0.36, 0.05], [0.56, 0.06], [0.72, 0.045], [0.82, 0.0], [0.86, 0.02], [0.9, 0.0], [0.92, -0.05], [0.88, -0.1], [0.01, -0.1]]);
  const dome = turned([[0.01, 0.34], [0.1, 0.33], [0.2, 0.27], [0.27, 0.16], [0.29, 0.1], [0.01, 0.08]]);
  const slot = box(0, 0.2, 0, 0.07, 0.2, 0.18, 0.02);
  const pose = { turn: [90, 0, 0] };
  const beads = [];
  for (let i = 0; i < 28; i += 1) beads.push(sphere(cos((i / 28) * TAU) * 0.655, sin((i / 28) * TAU) * 0.655, 0.055, 0.036));
  const bead = (x, y, z) => {
    const k = Math.round((atan2(y, x) / TAU) * 32) * (TAU / 32);
    return hypot(x - cos(k) * 0.65, y - sin(k) * 0.65, z - 0.055) - 0.04;
  };
  return {
    camera: view([-2.1, 1.2, 4.9], [0, 0, 0]),
    light: studio({ from: [-0.55, 0.7, 0.6] }),
    parts: [
      part(face, { ...pose, r: 0.98, shine: 0.9, hatch: (x, y, z) => [36 * (hypot(x, z) - 0.5 * y), 0] }),
      part(bead, { r: 0.72, shine: 0.9, hatch: disc(60), edge: 0 }),
      part(cut(dome, slot), { ...pose, c: [0, 0.2, 0], r: 0.38, shine: 0.95, hatch: (x, y, z) => [42 * (hypot(x, z) - 0.6 * y), 0] }),
      part(union(sphere(0, 0.5, 0.05, 0.05), sphere(0, -0.5, 0.05, 0.05)), { r: 0.56, hatch: along(1, 70), shine: 0.8 }),
      part(blend(0.05, capsule(0, 0, 0.2, 0, 0.2, 0.62, 0.05, 0.062), ellipsoid(0, 0.245, 0.72, 0.105, 0.105, 0.115)), { c: [0, 0.12, 0.45], r: 0.5, gap: true }),
    ],
  };
};

/** A seal, raised above the wax. */
export const seal = () => {
  const handle = turned([[0.01, 1.28], [0.12, 1.27], [0.21, 1.18], [0.24, 1.04], [0.2, 0.9], [0.11, 0.8], [0.1, 0.74], [0.15, 0.7], [0.1, 0.65], [0.13, 0.5], [0.19, 0.3], [0.2, 0.14], [0.14, 0.02], [0.12, -0.04], [0.18, -0.08], [0.18, -0.13], [0.13, -0.16], [0.16, -0.22], [0.3, -0.27], [0.36, -0.3], [0.36, -0.4], [0.33, -0.43], [0.01, -0.43]]);
  const wax = (x, y, z) => {
    const a = atan2(z, x);
    const r = hypot(x, z) / (1 + 0.055 * sin(3 * a + 0.4) + 0.04 * sin(5 * a + 2) + 0.03 * sin(8 * a));
    const lip = 0.11 - 0.055 * (r < 0.36 ? 1 : 0);
    return max(hypot(max(r - 0.42, 0), y * 1.3) - lip, -y - 0.03) * 0.7;
  };
  return {
    camera: view([-0.7, 2.1, 5.6], [0.1, 0, 0]),
    light: studio(),
    parts: [
      part(handle, { at: [-0.34, 0.12, 0], turn: [0, 0, 20], c: [0, 0.42, 0], r: 0.98, shine: 0.8 }),
      part(wax, { at: [0.42, -0.94, 0.25], r: 0.66, step: 0.7, gap: true }),
    ],
  };
};
