import assert from "node:assert/strict";
import test from "node:test";
import { plate } from "../src/art.mjs";
import { backShapes, cardShapes } from "../src/card.mjs";
import { loadDeck } from "../src/deck.mjs";
import { question, wordsOf } from "../src/layout.mjs";
import { BACK, CARD, GAP, INKS, TYPE } from "../src/theme.mjs";
import { measure } from "../src/type.mjs";

const deck = loadDeck();

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test("text is at least 7:1 against its card (WCAG AAA)", () => {
  for (const [suit, { stock, line }] of [...Object.entries(INKS), ["back", { stock: BACK.stock, line: BACK.text }]]) {
    assert.ok(contrast(line, stock) >= 7, `${suit}: ${contrast(line, stock).toFixed(1)}`);
  }
});

test("every question fits in three lines, inside the margins", () => {
  for (const c of deck.cards) {
    const lines = question(c.question);
    assert.ok(lines.length <= 3, `${c.id} needs ${lines.length} lines`);
    for (const l of lines) assert.ok(measure(l.text, TYPE.question) <= CARD.width - 2 * CARD.margin, c.id);
    assert.equal(lines.map((l) => l.text).join(" "), c.question);
  }
});

const points = ({ known, unknown, wires }) =>
  [known, ...unknown, ...wires.map((w) => w.line)].flatMap((p) => p.commands).filter((c) => c.length > 1).map((c) => c.slice(-2));

test("every object keeps clear of the question", () => {
  const air = 14;
  for (const c of deck.cards) {
    const boxes = wordsOf(c.question);
    for (const [x, y] of points(plate(c.art))) {
      const hit = boxes.some((b) => x > b.x0 - air && x < b.x1 + air && y > b.y0 - air && y < b.y1 + air);
      assert.ok(!hit, `${c.id}: the object touches the words at ${x}, ${y}`);
    }
  }
});

test("every object fills its card and keeps its unknown part in view", () => {
  const { width: W, height: H } = CARD;
  const inside = ([x, y]) => x >= 0 && x <= W && y >= 0 && y <= H;
  for (const c of deck.cards) {
    const { known, unknown } = plate(c.art);
    const box = [known, ...unknown].map((p) => p.bounds());
    const [x0, x1] = [Math.max(0, Math.min(...box.map((b) => b.x0))), Math.min(W, Math.max(...box.map((b) => b.x1)))];
    const [y0, y1] = [Math.max(0, Math.min(...box.map((b) => b.y0))), Math.min(H, Math.max(...box.map((b) => b.y1)))];
    assert.ok((x1 - x0) * (y1 - y0) > 0.24 * W * H, `${c.id} covers ${(((x1 - x0) * (y1 - y0)) / (W * H)).toFixed(2)} of its card`);
    const seen = points({ known: unknown[0], unknown: unknown.slice(1), wires: [] });
    const share = seen.filter(inside).length / seen.length;
    assert.ok(share > 0.5, `${c.id}: only ${(share * 100).toFixed(0)}% of the unknown part's outline is on the card`);
  }
});

test("white means unknown: every card and the back have a blank part, and nothing else is white", () => {
  for (const [name, shapes] of [...deck.cards.map((c) => [c.id, cardShapes(deck, c)]), ["back", backShapes(deck)]]) {
    assert.ok(shapes.some((s) => s.isGap), `${name} shows no unknown`);
    for (const s of shapes) assert.equal(s.fill === GAP || s.stroke === GAP, Boolean(s.isGap), name);
  }
});

test("the unknown part is large enough to be the first thing seen", () => {
  for (const c of deck.cards) {
    const area = plate(c.art).unknown.reduce((sum, p) => {
      const { x0, y0, x1, y1 } = p.bounds();
      return sum + (x1 - x0) * (y1 - y0);
    }, 0);
    assert.ok(area > 2500, `${c.id}: ${area.toFixed(0)} square units`);
  }
});

test("colour reaches the full bleed on every side, front and back", () => {
  const { width, height, bleed } = CARD;
  for (const shapes of [...deck.cards.map((c) => cardShapes(deck, c)), backShapes(deck)]) {
    assert.deepEqual(shapes[0].path.bounds(), { x0: -bleed, y0: -bleed, x1: width + bleed, y1: height + bleed });
  }
});

test("the suits differ in the shape of their mark, not only in colour", () => {
  const marks = Object.keys(deck.suits).map((suit) => {
    const c = deck.cards.find((x) => x.suit === suit);
    return cardShapes(deck, c).find((s) => s.isMark).path.toSvg();
  });
  assert.equal(new Set(marks).size, 4);
});
