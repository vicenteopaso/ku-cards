// What the objects have in common: light, placing, and the usual ways to lay lines.

import { curve, forward, inverse, lathe, place } from "../sdf.mjs";

const { abs, atan2, cos, hypot, PI, sin } = Math;
export const TAU = 2 * PI;
export const rad = (d) => (d * PI) / 180;

export const studio = (o = {}) => ({ from: [-0.62, 0.72, 0.62], back: [0.85, 0.2, -0.5], ambient: 0.1, key: 1.05, rim: 0.8, soft: 9, ...o });
export const inside = (inv, f) => (x, y, z, n) => f(...inv(x, y, z), n);

/** A square with generously rounded corners. */
export const plaque = (a, b, power = 0.36) =>
  Array.from({ length: 96 }, (_, i) => {
    const t = (i / 96) * TAU;
    const bend = (v) => Math.sign(v) * abs(v) ** power;
    return [a * bend(cos(t)), b * bend(sin(t))];
  });

/** Lines around the y axis. `lean` sends them inwards on flat tops, so they never stop. */
export const around = (per = 36, lean = 0.45) => (x, y, z) => [per * (y - lean * hypot(x, z)), 0];
/** Rings on a disc that faces the viewer. */
export const disc = (per = 36) => (x, y, z) => [per * (hypot(x, y) - 0.4 * z), 0];
export const along = (axis, per = 36) => (...p) => [per * p[axis], 0];
/** For boxes: each face has lines of its own. */
export const faces = (per = 36, front = "y", { grain = 0 } = {}) => (x, y, z, n) => {
  const wave = grain ? grain * (sin(x * 5.1 + y * 1.7 + 0.6) + 0.45 * sin(x * 12.7 + 2.1 * y)) : 0;
  if (abs(n[2]) >= abs(n[0]) && abs(n[2]) >= abs(n[1])) return [per * ((front === "y" ? y : front === "x" ? x : (x + y) * 0.71) + wave), n[2] > 0 ? 0 : 3];
  if (abs(n[1]) >= abs(n[0])) return [per * (z + wave), n[1] > 0 ? 1 : 4];
  return [per * (front === "x" ? z : y + wave), n[0] > 0 ? 2 : 5];
};
export const spokes = (count) => (x, y, z) => [(atan2(z, x) / TAU) * count, x < 0 && abs(z) < 0.004 ? 1 : 0];

/**
 * One part of an object, in its own space.
 * `r` is the radius of a ball around `c` that contains it, before placing.
 */
export const part = (shape, { at, turn, scale, c = [0, 0, 0], r, hatch, ...rest }) => {
  const move = { at: at ?? [0, 0, 0], turn: turn ?? [0, 0, 0], scale: scale ?? 1 };
  const still = !at && !turn && !scale;
  const back = inverse(move);
  const zero = back(0, 0, 0);
  const spin = (n) => back(...n).map((v, i) => (v - zero[i]) * move.scale);
  const lines = hatch ?? around();
  return {
    shape: still ? shape : place(shape, move),
    bound: [...forward(move)(...c), r * move.scale],
    hatch: still ? lines : (x, y, z, n) => lines(...back(x, y, z), spin(n)),
    shine: 0.6,
    gloss: 22,
    ...rest,
  };
};

export const turned = (profile, steps = 5) => lathe(curve(profile, steps));

/** A straight thread. */
export const thread = (a, b, width, steps = 40) => ({
  width,
  points: Array.from({ length: steps + 1 }, (_, i) => a.map((v, k) => v + ((b[k] - v) * i) / steps)),
});
/** A thread through points. */
export const strand = (points, width, steps = 12, closed = false) => {
  const p = curve(points, steps, closed);
  return { width, points: closed ? [...p, p[0]] : p };
};
/** Threads placed like a part. */
export const move = (threads, m) => {
  const go = forward({ at: [0, 0, 0], turn: [0, 0, 0], scale: 1, ...m });
  return threads.map((t) => ({ ...t, points: t.points.map((p) => go(...p)) }));
};
export const hoop = (r, y, width, n = 120) => ({ width, points: Array.from({ length: n + 1 }, (_, i) => [r * cos((i / n) * TAU), y, r * sin((i / n) * TAU)]) });
export const ring = (r, z, width, n = 120) => ({ width, points: Array.from({ length: n + 1 }, (_, i) => [r * cos((i / n) * TAU), r * sin((i / n) * TAU), z]) });
export const view = (from, at = [0, 0, 0]) => ({ from, at, scale: 1000, centre: [315, 280] });
