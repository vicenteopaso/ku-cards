// The logo: the flower on the back of the cards, drawn to be read small. Fifty-two solid
// petals, a ring of thirteen for each suit, and one of them is white, which means unknown.

import { path } from "./path.mjs";
import { BACK, GAP, INKS } from "./theme.mjs";

const SIZE = 100;

/** One petal, from its root to its tip. */
const petal = (turn, { from, to, half }) => {
  const at = (u, side) => {
    const [r, s] = [from + (to - from) * u, half * side];
    return [SIZE / 2 + r * Math.cos(turn) - s * Math.sin(turn), SIZE / 2 + r * Math.sin(turn) + s * Math.cos(turn)];
  };
  return path()
    .M(...at(0, 0))
    .C(...at(0.3, 0.35), ...at(0.42, 1.25), ...at(0.68, 0.95))
    .C(...at(0.85, 0.7), ...at(0.95, 0.25), ...at(1, 0))
    .C(...at(0.95, -0.25), ...at(0.85, -0.7), ...at(0.68, -0.95))
    .C(...at(0.42, -1.25), ...at(0.3, -0.35), ...at(0, 0))
    .Z();
};

/** The rings from the outside in, each with its suit, and the white petal after the first one. */
const flower = (count, rings, scale) =>
  rings.flatMap(({ suit, ...ring }, k) => {
    const size = Object.fromEntries(Object.entries(ring).map(([name, n]) => [name, n * scale]));
    const petals = Array.from({ length: count }, (_, i) => petal(((i + (k % 2) / 2) / count) * 2 * Math.PI - Math.PI / 2, size));
    const blank = k === 0 ? petals.splice(1, 1) : [];
    return [
      { suit, count: petals.length, path: path().add(...petals) },
      ...blank.map((p) => ({ isGap: true, count: 1, path: p })),
    ];
  });

const RINGS = [
  { suit: "moon", from: 24, to: 48, half: 6.6 },
  { suit: "speech", from: 17, to: 37, half: 5.2 },
  { suit: "ring", from: 11, to: 27, half: 3.9 },
  { suit: "delta", from: 2, to: 18, half: 2.8 },
];

/** In a browser tab fifty-two petals are a grey dot, so there it has twenty-four. */
const FEW = [
  { suit: "moon", from: 16, to: 47, half: 9.5 },
  { suit: "speech", from: 10, to: 34, half: 7 },
  { suit: "delta", from: 2, to: 22, half: 5 },
];

export const logo = (scale = 1) => flower(13, RINGS, scale);
export const smallLogo = (scale = 1) => flower(8, FEW, scale);

/** On its own dark ground, for a place whose colour we do not know. */
export const iconSvg = (shapes, { gap, corner }) =>
  [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}" role="img" aria-label="KU Cards">`,
    `<rect width="${SIZE}" height="${SIZE}" rx="${corner}" fill="${BACK.stock}"/>`,
    ...shapes.map(
      ({ suit, path: p }) =>
        `<path d="${p.toSvg()}" fill="${suit ? INKS[suit].line : GAP}" stroke="${BACK.stock}" stroke-width="${gap}" stroke-linejoin="round"/>`,
    ),
    "</svg>",
    "",
  ].join("\n");
