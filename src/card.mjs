// Lays out one card as a flat list of shapes. SVG and PDF are both written from
// that list, so the screen version and the print version cannot differ.

import { plate } from "./art.mjs";
import { rings } from "./guilloche.mjs";
import { ellipse, path, polygon, rect, roundRect } from "./path.mjs";
import { BACK, CARD, GAP, INKS, TYPE } from "./theme.mjs";
import { question } from "./layout.mjs";
import { measure, outline } from "./type.mjs";

const { width: W, height: H, bleed: B, margin: M } = CARD;
const BLEED = { x0: -B, y0: -B, x1: W + B, y1: H + B };
const ground = (fill) => ({ path: rect(-B, -B, W + 2 * B, H + 2 * B), fill });

/**
 * Each suit has its own mark, so suits differ by shape and not only by colour:
 * a delta for the diff, a closed ring, a speech mark, and a moon.
 */
export const mark = (suit, x, y, s) => {
  if (suit === "delta") {
    return polygon([x, y + s], [x + s * 0.56, y], [x + s * 1.12, y + s]).add(
      polygon([x + s * 0.27, y + s * 0.84], [x + s * 0.85, y + s * 0.84], [x + s * 0.56, y + s * 0.32]),
    );
  }
  if (suit === "ring") return ellipse(x + s / 2, y + s / 2, s / 2).add(ellipse(x + s / 2, y + s / 2, s * 0.33));
  if (suit === "moon") {
    const [cx, cy, r] = [x + s * 0.52, y + s / 2, s * 0.54];
    return path().arc(cx, cy, r, 52, 308, { move: true }).arc(cx + r * 0.42, cy, r * 0.81, 283, 77).Z();
  }
  return path()
    .M(x, y + s * 0.38)
    .C(x, y + s * 0.02, x + s * 0.3, y - s * 0.02, x + s * 0.56, y - s * 0.02)
    .C(x + s * 0.84, y - s * 0.02, x + s * 1.12, y + s * 0.04, x + s * 1.12, y + s * 0.38)
    .C(x + s * 1.12, y + s * 0.7, x + s * 0.86, y + s * 0.78, x + s * 0.6, y + s * 0.78)
    .L(x + s * 0.24, y + s * 1.04)
    .L(x + s * 0.3, y + s * 0.74)
    .C(x + s * 0.1, y + s * 0.68, x, y + s * 0.56, x, y + s * 0.38)
    .Z();
};

const lace = ([cx, cy], colour) => {
  const base = { cx, cy, from: 26, to: 1050, step: 15, waves: 24, swing: 15, box: BLEED };
  return [0.17, -0.17].map((twist) => ({ path: rings({ ...base, twist }), stroke: colour, width: 1.1, join: "round" }));
};

export const cardShapes = (deck, card) => {
  const ink = INKS[card.suit];
  const { mass, known, unknown, wires, centre } = plate(card.art);
  const footer = H - 50;
  const { label } = deck.kinds[card.kind];
  const idWidth = measure(card.id, TYPE.id);
  return [
    ground(ink.stock),
    ...lace(centre, ink.ground),
    { path: mass, fill: ink.stock, stroke: ink.stock, width: 9, join: "round" },
    { path: known, fill: ink.line },
    ...unknown.map((p) => ({ path: p, fill: GAP, rule: "evenodd", isGap: true })),
    ...wires.flatMap(({ line, margin }) => [{ path: margin, fill: ink.stock }, { path: line, fill: ink.line }]),
    { path: mark(card.suit, M, 42, 25), fill: ink.line, rule: "evenodd", isMark: true },
    { path: outline(label, M + 40, 64, TYPE.label), fill: ink.line },
    { path: outline(card.rank, W - M - measure(card.rank, TYPE.rank), 70, TYPE.rank), fill: ink.line, isRank: true },
    ...question(card.question).map((l) => ({ path: outline(l.text, M, l.y, TYPE.question), fill: ink.line })),
    { path: outline(card.title, M, footer, TYPE.title), fill: ink.line },
    { path: outline(card.id, W - M - idWidth, footer, TYPE.id), fill: ink.line },
  ];
};

/** One petal of the rosette, as lines that run from its root to its tip and swell in the middle. */
const petal = (cx, cy, turn, { from, to, half, count }) => {
  const lines = [];
  const at = (u, v) => {
    // The widest point sits beyond the middle, as on a real petal.
    const spread = Math.sin(Math.PI * u ** 1.25) ** 0.85 * half;
    const [r, side] = [from + (to - from) * u, v * spread];
    return [cx + r * Math.cos(turn) - side * Math.sin(turn), cy + r * Math.sin(turn) + side * Math.cos(turn)];
  };
  for (let k = 0; k < count; k += 1) {
    const v = -1 + (2 * k) / (count - 1);
    const [one, two] = [[], []];
    for (let i = 0; i <= 48; i += 1) {
      const u = i / 48;
      const [x, y] = at(u, v);
      const edge = k === 0 || k === count - 1;
      // Light falls from the left of each petal, so every petal is rounded.
      const light = 0.5 + 0.5 * Math.cos((v + 0.35) * 2.2);
      const wide = (edge ? 1.5 : 0.35 + 3.9 * light * Math.sin(Math.PI * u) ** 1.4) / 2;
      const [px, py] = [-Math.sin(turn), Math.cos(turn)];
      one.push([x + px * wide, y + py * wide]);
      two.unshift([x - px * wide, y - py * wide]);
    }
    lines.push(polygon(...one, ...two));
  }
  const edge = (v) => Array.from({ length: 49 }, (_, i) => at(i / 48, v));
  return { lines: path().add(...lines), shape: polygon(...edge(-1), ...edge(1).reverse()) };
};

/** The back: a rosette of fifty-two petals, a ring of thirteen for each suit. One is blank. */
export const backShapes = (deck) => {
  const [cx, cy] = [W / 2, H / 2 - 18];
  const { stock, ground: fine, text } = BACK;
  const shapes = [
    ground(stock),
    ...[0.13, -0.13].map((twist) => ({
      path: rings({ cx, cy, from: 24, to: 660, step: 13, waves: 26, swing: 19, twist, box: BLEED }),
      stroke: fine,
      width: 1.1,
      join: "round",
    })),
  ];
  // From the outside in, so that each ring lies on the one behind it.
  const sizes = [
    { from: 150, to: 292, half: 36, count: 13 },
    { from: 112, to: 226, half: 29, count: 11 },
    { from: 78, to: 168, half: 22, count: 9 },
    { from: 50, to: 118, half: 15, count: 7 },
  ];
  const suits = Object.keys(deck.suits).reverse();
  const n = deck.ranks.length;
  sizes.forEach((size, k) => {
    for (let i = 0; i < n; i += 1) {
      const turn = ((i + (k % 2) / 2) / n) * 2 * Math.PI - Math.PI / 2;
      const { lines, shape } = petal(cx, cy, turn, size);
      shapes.push({ path: shape, fill: stock, stroke: stock, width: 6, join: "round" });
      if (k === 0 && i === 2) shapes.push({ path: shape, fill: GAP, rule: "evenodd", isGap: true });
      else shapes.push({ path: lines, fill: INKS[suits[k]].line });
    }
  });
  shapes.push({ path: ellipse(cx, cy, 47), fill: stock }, { path: ellipse(cx, cy, 43), stroke: text, width: 1.4 });
  const big = { font: "display", size: 38 };
  shapes.push({ path: outline(deck.prefix, cx - measure(deck.prefix, big) / 2, cy + 13, big), fill: text });
  const name = { font: "display", size: 40 };
  shapes.push({ path: outline(deck.longName, cx - measure(deck.longName, name) / 2, H - 58, name), fill: text });
  return shapes;
};

export const trim = roundRect(0, 0, W, H, CARD.radius);
