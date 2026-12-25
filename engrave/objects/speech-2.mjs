import { blend, box, capsule, curve, cut, ellipsoid, rod, slab, sphere, torus, tube, union } from "../sdf.mjs";
import { along, around, disc, faces, move, part, rad, strand, studio, TAU, thread, turned, view } from "./kit.mjs";

const { abs, atan2, cos, hypot, max, min, PI, round, sin, sign, sqrt } = Math;

/** A brass telescope on its stand, without its eyepiece. */
export const telescope = () => {
  const pose = { at: [0, 0.42, 0], turn: [0, 0, 68] };
  const barrel = turned([[0.01, -1.5], [0.24, -1.5], [0.27, -1.46], [0.27, -1.34], [0.23, -1.3], [0.22, -0.2], [0.24, -0.16], [0.24, -0.08], [0.19, -0.05], [0.18, 0.55], [0.205, 0.58], [0.205, 0.66], [0.16, 0.69], [0.01, 0.69]]);
  const eyepiece = turned([[0.01, 0.72], [0.13, 0.72], [0.13, 1.1], [0.17, 1.13], [0.17, 1.2], [0.11, 1.24], [0.12, 1.32], [0.16, 1.36], [0.01, 1.37]]);
  const stand = blend(0.03, rod([0, 0.3, 0], [0, -0.55, 0], 0.055), sphere(0, 0.18, 0, 0.1), sphere(0, -0.28, 0, 0.085), sphere(0, -0.6, 0, 0.12));
  const leg = (a) => tube(curve([[0, -0.6, 0], [cos(a) * 0.28, -0.66, sin(a) * 0.28], [cos(a) * 0.5, -0.92, sin(a) * 0.5], [cos(a) * 0.72, -1.12, sin(a) * 0.72], [cos(a) * 0.86, -1.1, sin(a) * 0.86]], 8), (t) => 0.055 - 0.015 * t);
  return {
    camera: view([-1.6, 0.9, 6]),
    light: studio(),
    parts: [
      part(barrel, { ...pose, c: [0, -0.4, 0], r: 1.2, shine: 0.95 }),
      part(eyepiece, { ...pose, c: [0, 1.04, 0], r: 0.4, gap: true }),
      part(stand, { c: [0, -0.15, 0], r: 0.62, shine: 0.85 }),
      ...[25, 145, 265].map((d, i) => part(leg(rad(d)), { c: [cos(rad(d)) * 0.45, -0.85, sin(rad(d)) * 0.45], r: 0.56, group: `leg${i}`, shine: 0.85, hatch: along(1, 50) })),
    ],
  };
};

/** Four nesting dolls. The smallest is only its shape. */
export const dolls = () => {
  const doll = turned([[0.005, 1.0], [0.12, 0.98], [0.24, 0.9], [0.31, 0.76], [0.3, 0.62], [0.25, 0.52], [0.27, 0.42], [0.38, 0.22], [0.44, -0.02], [0.45, -0.04], [0.45, -0.07], [0.435, -0.1], [0.42, -0.4], [0.34, -0.66], [0.3, -0.72], [0.31, -0.78], [0.01, -0.78]]);
  const face = union(torus(0, 0.72, 0.258, 0.172, 0.022), sphere(-0.062, 0.755, 0.3, 0.026), sphere(0.062, 0.755, 0.3, 0.026), capsule(-0.03, 0.655, 0.302, 0.03, 0.655, 0.302, 0.012));
  const parts = [];
  [[-1.28, 1.12, -0.35], [-0.2, 0.84, 0], [0.62, 0.6, 0.3], [1.18, 0.4, 0.5]].forEach(([x, s, z], i) => {
    const at = [x, -0.86 + 0.78 * s, z];
    parts.push(part(doll, { at, scale: s, r: 1.06, gap: i === 3, group: `doll${i}`, shine: 0.9, gloss: 26, hatch: around(36 * s, 0.35) }));
    if (i < 3) {
      parts.push(part(face, { at, scale: s, c: [0, 0.72, 0.26], r: 0.21, group: `face${i}`, shine: 0.9, hatch: (px, py) => [60 * (py + 0.4 * px), 0] }));
      const apron = [];
      for (let k = 0; k < 5; k += 1) {
        const a = rad(-36 + k * 18);
        apron.push(sphere(sin(a) * 0.43, 0.1 - 0.05 * abs(k - 2), cos(a) * 0.43, 0.036));
      }
      parts.push(part(union(...apron), { at, scale: s, c: [0, 0.05, 0.3], r: 0.42, group: `dots${i}`, shine: 0.9, hatch: disc(70), edge: 0 }));
    }
  });
  return { camera: view([0.2, 0.9, 6.4], [0, -0.1, 0]), light: studio(), parts };
};

/** A signpost with one of its arms missing. */
export const signpost = () => {
  const board = slab([[0.05, -0.15], [1.05, -0.15], [1.27, 0], [1.05, 0.15], [0.05, 0.15]], 0.045, 0.015);
  const post = turned([[0.01, 1.42], [0.05, 1.4], [0.11, 1.3], [0.11, 1.22], [0.06, 1.14], [0.1, 1.1], [0.1, 1.06], [0.075, 1.02], [0.075, -1.1], [0.12, -1.16], [0.14, -1.3], [0.01, -1.3]]);
  const lines = faces(44, "y", { grain: 0.014 });
  const arm = (y, yaw, gap = false) => part(board, { at: [0, y, 0], turn: [0, yaw, 0], c: [0.66, 0, 0], r: 0.72, gap, group: `arm${y}`, hatch: lines, shine: 0.15 });
  return {
    camera: view([-0.7, 0.5, 6.4]),
    light: studio({ from: [-0.5, 0.7, 0.75] }),
    parts: [part(post, { r: 1.45, shine: 0.6 }), arm(0.82, 14), arm(0.42, 172), arm(0.02, 38, true), arm(-0.38, -160)],
  };
};

/** A pair of round spectacles with one lens missing. */
export const spectacles = () => {
  const pose = { turn: [14, -24, 0] };
  const rim = (x) => torus(x, 0, 0, 0.52, 0.042);
  const arm = (s) => tube(curve([[s * 1.16, 0.12, 0], [s * 1.24, 0.13, -0.08], [s * 1.26, 0.13, -0.8], [s * 1.24, 0.12, -1.6], [s * 1.2, -0.05, -1.95], [s * 1.18, -0.3, -2.1]], 8), 0.03);
  const nose = tube(curve([[-0.16, 0.12, 0.02], [-0.08, 0.24, 0.06], [0.08, 0.24, 0.06], [0.16, 0.12, 0.02]], 8), 0.036);
  const lens = (x0) => (x, y, z) => max(hypot(x - x0, y) - 0.485, abs(z) - 0.012);
  return {
    camera: view([0, 0.7, 6.2]),
    light: studio({ from: [-0.5, 0.75, 0.6] }),
    parts: [
      part(union(rim(-0.66), rim(0.66), nose, capsule(-1.17, 0.12, 0, -1.2, 0.12, 0, 0.04), capsule(1.17, 0.12, 0, 1.2, 0.12, 0, 0.04)), { ...pose, r: 1.3, shine: 1, hatch: (x, y) => [40 * (y + 0.35 * x), 0] }),
      part(union(arm(-1), arm(1)), { ...pose, c: [0, 0, -1], r: 1.7, shine: 0.9, hatch: along(2, 40) }),
      part(lens(-0.66), { ...pose, c: [-0.66, 0, 0], r: 0.5, shine: 0.2, albedo: 0.5, hatch: (x, y) => [40 * (x + y) * 0.7, 0], shade: (x, y) => 0.35 + 0.9 * max(0, sin((x * 0.9 + y) * 4.4 + 1.2)) ** 4 }),
      part(lens(0.66), { ...pose, c: [0.66, 0, 0], r: 0.5, gap: true }),
    ],
  };
};

/** A door frame. The door is only its shape. */
export const door = () => {
  const lines = faces(38, "y");
  const upright = faces(44, "x");
  const parts = [
    part(union(box(-0.78, 0, 0, 0.13, 1.3, 0.12, 0.02), box(0.78, 0, 0, 0.13, 1.3, 0.12, 0.02)), { r: 1.6, hatch: upright, shine: 0.2 }),
    part(union(box(-0.78, 0, 0.12, 0.05, 1.12, 0.03, 0.015), box(0.78, 0, 0.12, 0.05, 1.12, 0.03, 0.015)), { r: 1.4, hatch: upright, shine: 0.4 }),
    part(union(box(-0.78, -1.18, 0.02, 0.17, 0.16, 0.15, 0.02), box(0.78, -1.18, 0.02, 0.17, 0.16, 0.15, 0.02)), { r: 1.6, hatch: lines, shine: 0.2 }),
    part(union(box(0, 1.38, 0.02, 1.0, 0.09, 0.17, 0.02), box(0, 1.52, 0.04, 1.08, 0.05, 0.22, 0.02), box(0, 1.25, 0, 0.93, 0.07, 0.13, 0.015)), { c: [0, 1.38, 0], r: 1.14, hatch: lines, shine: 0.25 }),
    part(slab([[-1.02, 1.58], [1.02, 1.58], [0, 2.0]], 0.13, 0.02), { c: [0, 1.75, 0], r: 1.1, hatch: lines, shine: 0.2 }),
    part(union(box(0, -1.4, 0.18, 1.16, 0.07, 0.36, 0.02), box(0, -1.54, 0.32, 1.34, 0.07, 0.56, 0.02)), { c: [0, -1.47, 0.25], r: 1.5, hatch: faces(36, "y"), shine: 0.12 }),
    part(box(0.63, 0, 0, 0.63, 1.17, 0.035, 0.01), { at: [-0.64, -0.03, -0.02], turn: [0, 38, 0], c: [0.63, 0, 0], r: 1.35, gap: true }),
  ];
  return { camera: view([1.7, 1.7, 6.4], [0, 0.2, 0]), light: studio({ from: [-0.45, 0.65, 0.8] }), parts };
};

/** A silver dish cover, raised. What it was hiding is only a shape. */
export const cloche = () => {
  const dome = turned([[0.01, 1.0], [0.3, 0.96], [0.62, 0.78], [0.86, 0.46], [0.95, 0.1], [0.97, 0.02], [1.02, 0.0], [1.02, -0.05], [0.95, -0.05], [0.9, 0.1], [0.82, 0.42], [0.58, 0.72], [0.28, 0.9], [0.01, 0.94]]);
  const knob = turned([[0.01, 1.36], [0.1, 1.35], [0.15, 1.27], [0.13, 1.18], [0.06, 1.12], [0.07, 1.04], [0.14, 0.99], [0.01, 0.97]]);
  const tray = turned([[0.01, -0.62], [0.9, -0.62], [1.05, -0.58], [1.32, -0.5], [1.4, -0.5], [1.4, -0.55], [1.3, -0.58], [1.06, -0.67], [0.9, -0.72], [0.01, -0.72]]);
  const pose = { at: [0.34, 0.42, -0.1], turn: [0, 0, -24] };
  const thing = (x, y, z) => blend(0.18, ellipsoid(0, 0, 0, 0.5, 0.4, 0.46), sphere(-0.16, 0.3, 0, 0.24), sphere(0.2, 0.22, 0.05, 0.26))(x, y, z);
  return {
    camera: view([0, 2.1, 5.9]),
    light: studio(),
    parts: [
      part(tray, { c: [0, -0.6, 0], r: 1.44, shine: 0.95, hatch: (x, y, z) => [32 * hypot(x, z), 0] }),
      part(dome, { ...pose, c: [0, 0.4, 0], r: 1.14, shine: 1, gloss: 26, hatch: around(34, 0.2) }),
      part(knob, { ...pose, c: [0, 1.16, 0], r: 0.26, shine: 1, hatch: around(50, 0.3) }),
      part(thing, { at: [-0.42, -0.3, 0.2], r: 0.72, step: 0.7, gap: true }),
    ],
  };
};

/** A carved picture frame. The picture is missing. */
export const frame = () => {
  const [w, h] = [0.72, 0.92];
  const profile = [[0, 0.02], [0.03, 0.09], [0.07, 0.1], [0.09, 0.07], [0.13, 0.08], [0.2, 0.16], [0.28, 0.22], [0.34, 0.2], [0.37, 0.13], [0.42, 0.12], [0.44, 0.06], [0.44, -0.06], [0, -0.06]];
  const cross = slab(curve(profile, 5, true), 5, 0);
  const out = (x, y) => max(abs(x) - w, abs(y) - h);
  const body = (x, y, z) => cross(out(x, y), z, 0) * 0.8;
  const side = (x, y) => (abs(x) - w > abs(y) - h ? (x > 0 ? 0 : 1) : y > 0 ? 2 : 3);
  const bead = (x, y, z) => {
    const q = 0.11;
    const nearX = max(min(round(x / q) * q, w + 0.11), -w - 0.11);
    const nearY = max(min(round(y / q) * q, h + 0.11), -h - 0.11);
    const a = hypot(x - sign(x || 1) * (w + 0.11), y - nearY);
    const b = hypot(x - nearX, y - sign(y || 1) * (h + 0.11));
    return hypot(min(a, b), z - 0.09) - 0.04;
  };
  const corner = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) corner.push(blend(0.05, ellipsoid(sx * (w + 0.29), sy * (h + 0.29), 0.2, 0.15, 0.15, 0.09), sphere(sx * (w + 0.29), sy * (h + 0.29), 0.27, 0.07), ellipsoid(sx * (w + 0.12), sy * (h + 0.33), 0.2, 0.13, 0.07, 0.06), ellipsoid(sx * (w + 0.33), sy * (h + 0.12), 0.2, 0.07, 0.13, 0.06)));
  return {
    camera: view([-1.9, 0.7, 6]),
    light: studio({ from: [-0.55, 0.7, 0.65] }),
    parts: [
      part(body, { r: 1.72, step: 0.75, shine: 0.75, hatch: (x, y, z) => [40 * (out(x, y) + 0.5 * z), side(x, y)] }),
      part(bead, { r: 1.5, step: 0.6, shine: 0.9, hatch: disc(60), edge: 0 }),
      part(union(...corner), { r: 1.75, step: 0.8, shine: 0.85, hatch: (x, y) => [40 * (x + y) * 0.71, 0] }),
      part(box(0, 0, 0, w + 0.01, h + 0.01, 0.02, 0.005), { r: 1.2, gap: true }),
    ],
    wires: [thread([-0.5, 1.3, -0.1], [0, 1.72, -0.12], 3), thread([0.5, 1.3, -0.1], [0, 1.72, -0.12], 3)],
  };
};

/** Piano keys. One of them is only its shape. */
export const piano = () => {
  const parts = [];
  const lines = faces(40, "x");
  for (let i = 0; i < 9; i += 1) {
    const x = (i - 4) * 0.325;
    parts.push(part(box(x, 0, 0, 0.155, 0.13, 0.95, 0.025), { c: [x, 0, 0], r: 0.98, gap: i === 5, group: `w${i}`, shine: 0.5, hatch: (px, py, z, n) => (abs(n[1]) > 0.6 ? [34 * z, 1] : abs(n[2]) > 0.6 ? [40 * py, 0] : [40 * py, 2]) }));
  }
  for (const i of [0, 1, 3, 4, 5, 7, 8]) {
    if (i === 8) continue;
    const x = (i - 3.5) * 0.325;
    parts.push(part(box(x, 0.2, -0.36, 0.085, 0.13, 0.58, 0.035), { c: [x, 0.2, -0.36], r: 0.62, group: `b${i}`, albedo: 0.16, shine: 0.9, gloss: 12, hatch: (px, py, z, n) => (abs(n[1]) > 0.5 ? [40 * z, 1] : abs(n[2]) > 0.5 ? [50 * py, 0] : [50 * py, 2]) }));
  }
  parts.push(part(box(0, 0.02, -1.08, 1.6, 0.36, 0.1, 0.03), { c: [0, 0, -1.08], r: 1.66, hatch: faces(34, "y", { grain: 0.02 }), shine: 0.4 }));
  parts.push(part(box(0, -0.18, 1.06, 1.6, 0.1, 0.08, 0.03), { c: [0, -0.18, 1.06], r: 1.62, hatch: faces(38, "y"), shine: 0.4 }));
  void lines;
  return { camera: view([-1.7, 3.2, 5.0], [0, 0, 0]), light: studio({ from: [-0.55, 0.8, 0.35] }), parts };
};

/** A cake on its stand with one slice missing. */
export const cake = () => {
  const stand = turned([[0.01, -0.42], [1.12, -0.42], [1.2, -0.38], [1.22, -0.44], [1.16, -0.5], [0.5, -0.52], [0.18, -0.58], [0.1, -0.7], [0.14, -0.78], [0.09, -0.86], [0.14, -1.0], [0.36, -1.12], [0.56, -1.16], [0.56, -1.22], [0.01, -1.22]]);
  const tier = turned([[0.01, 0.34], [0.8, 0.34], [0.86, 0.3], [0.88, 0.22], [0.87, 0.08], [0.89, 0.02], [0.87, -0.04], [0.88, -0.36], [0.84, -0.41], [0.01, -0.41]]);
  const wedge = (grow) => (x, y, z) => {
    const a = atan2(x, z) - rad(18);
    return (abs(a) - rad(23)) * hypot(x, z) - grow;
  };
  const berries = [];
  for (let i = 0; i < 8; i += 1) {
    const a = rad(18 + 45 * i);
    if (i === 0) continue;
    berries.push(blend(0.05, ellipsoid(sin(a) * 0.62, 0.39, cos(a) * 0.62, 0.13, 0.08, 0.13), sphere(sin(a) * 0.62, 0.5, cos(a) * 0.62, 0.085)));
  }
  const cream = (x, y, z) => {
    const k = round((atan2(x, z) / TAU) * 40) * (TAU / 40);
    return max(hypot(x - sin(k) * 0.9, (y + 0.38) * 0.9, z - cos(k) * 0.9) - 0.07, -wedge(0.03)(x, y, z));
  };
  const slice = (x, y, z) => max(tier(x, y, z), wedge(-0.03)(x, y, z));
  const out = [sin(rad(18)) * 0.3, 0, cos(rad(18)) * 0.3];
  return {
    camera: view([-0.5, 2.0, 6]),
    light: studio(),
    parts: [
      part(stand, { c: [0, -0.8, 0], r: 1.32, shine: 0.85, hatch: around(34, 0.7) }),
      part(cut(tier, wedge(0.02)), { r: 1.0, step: 0.85, shine: 0.3, hatch: (x, y, z) => { const side = wedge(0.02)(x, y, z) < 0.012 && y < 0.33; return side ? [44 * y, 1] : [34 * (hypot(x, z) - 0.9 * y), 0]; } }),
      part(cream, { c: [0, -0.38, 0], r: 1.05, step: 0.7, shine: 0.6, hatch: along(1, 60), edge: 0 }),
      part(union(...berries), { c: [0, 0.44, 0], r: 0.84, shine: 0.9, hatch: around(48, 0.1) }),
      part(slice, { at: out, r: 1.0, step: 0.85, gap: true }),
    ],
  };
};

/** An open umbrella with one panel missing. */
export const umbrella = () => {
  const pose = { at: [0, 0.35, 0], turn: [27, 0, 30] };
  const n = 8;
  const gone = 1;
  const top = (r) => sqrt(max(0, 1.5 ** 2 - r * r)) - 0.85;
  const panel = (i) => (x, y, z) => {
    const mid = ((i + 0.5) / n) * TAU;
    let b = atan2(z, x) - mid;
    b -= TAU * round(b / TAU);
    const c = max(0, cos((b * n) / 2 * 0.96));
    const r = hypot(x, z);
    // Cloth hangs a little between two ribs, and its edge curves inwards.
    const d = abs(hypot(r, y + 0.85) - 1.5 + 0.06 * c * min(1, r)) - 0.014;
    return max(d, r - 1.26 + 0.15 * c, (abs(b) - TAU / n / 2 + 0.008) * r, -0.5 - y) * 0.85;
  };
  const parts = [];
  for (let i = 0; i < n; i += 1) {
    const mid = ((i + 0.5) / n) * TAU;
    parts.push(part(panel(i), { ...pose, c: [cos(mid) * 0.62, 0.35, sin(mid) * 0.62], r: 0.9, step: 0.75, gap: i === gone, group: `p${i}`, shine: 0.35, gloss: 12, fold: 0.03, hatch: (x, y, z) => [34 * hypot(x, z), 0] }));
  }
  const grip = tube(curve([[0, 0.62, 0], [0, 0, 0], [0, -0.9, 0], [0, -1.3, 0], [0.04, -1.5, 0], [0.18, -1.6, 0], [0.32, -1.5, 0], [0.34, -1.38, 0]], 8), (t) => (t > 0.68 ? 0.055 : 0.026));
  parts.push(part(blend(0.02, grip, rod([0, 0.6, 0], [0, 0.92, 0], 0.022), sphere(0, 0.68, 0, 0.05)), { ...pose, c: [0.1, -0.35, 0], r: 1.36, shine: 0.7, hatch: around(44, 0.2) }));
  const ribs = [];
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * TAU;
    ribs.push(thread([0, -0.1, 0], [cos(a) * 0.62, top(0.62) - 0.04, sin(a) * 0.62], 2.4));
  }
  return { camera: view([0.2, 0.9, 6.2]), light: studio(), parts, wires: move(ribs, pose) };
};

/** A champagne bottle. The cork is already gone. */
export const champagne = () => {
  const pose = { at: [-0.18, -0.35, 0], turn: [0, 0, -24] };
  const glass = turned([[0.01, 1.2], [0.1, 1.2], [0.135, 1.17], [0.135, 1.08], [0.115, 1.05], [0.12, 0.8], [0.15, 0.56], [0.26, 0.28], [0.38, 0.04], [0.42, -0.16], [0.42, -1.12], [0.37, -1.22], [0.01, -1.22]]);
  const cork = turned([[0.005, 0.24], [0.12, 0.22], [0.17, 0.14], [0.165, 0.07], [0.115, 0.02], [0.12, -0.1], [0.14, -0.2], [0.13, -0.23], [0.005, -0.23]]);
  const foil = (x, y, z) => glass(x, y, z) - 0.014 + max(0, 0.44 - y) * 2;
  const label = (x, y, z) => max(abs(hypot(x, z) - 0.425) - 0.01, abs(y + 0.62) - 0.27, abs(atan2(x, z)) * 0.42 - 0.4);
  const spray = [];
  for (const [a, l] of [[-6, 0.62], [-22, 0.42], [10, 0.4], [-36, 0.26], [24, 0.24]]) {
    const d = rad(90 + a);
    spray.push(strand([[cos(d) * 0.14, 1.26 + sin(d) * 0.02, 0], [cos(d) * l * 0.6, 1.24 + sin(d) * l * 0.65, 0.02], [cos(d) * l * 1.15, 1.24 + sin(d) * l * 0.95, 0.04]], 3.4, 8));
  }
  return {
    camera: view([-0.3, 0.5, 6.2]),
    light: studio(),
    parts: [
      part(glass, { ...pose, r: 1.3, shine: 1.1, gloss: 24, albedo: 0.8, hatch: around(36, 0.3) }),
      part(foil, { ...pose, c: [0, 0.85, 0], r: 0.52, step: 0.7, shine: 0.9, gloss: 9, hatch: (x, y, z) => [16 * atan2(x, z) + 26 * y, 0] }),
      part(label, { ...pose, c: [0, -0.62, 0.2], r: 0.55, step: 0.7, shine: 0.1, hatch: along(1, 60), albedo: 1.1 }),
      part(cork, { at: [1.02, 1.36, 0], turn: [0, 0, -58], r: 0.34, gap: true }),
    ],
    wires: move(spray, pose),
  };
};
