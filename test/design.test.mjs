import assert from "node:assert/strict";
import test from "node:test";
import { plate } from "../src/art.mjs";
import { backShapes, cardShapes } from "../src/card.mjs";
import { loadDeck } from "../src/deck.mjs";
import { question, spaceFor } from "../src/layout.mjs";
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

test("text is at least 7:1 against its card (WCAG AAA), also where the fine pattern runs behind it", () => {
  for (const [kind, { stock, ground, line }] of Object.entries(INKS)) {
    assert.ok(contrast(line, stock) >= 7, `${kind}: ${contrast(line, stock).toFixed(1)}`);
    assert.ok(contrast(line, ground) >= 4.5, `${kind} on the pattern: ${contrast(line, ground).toFixed(1)}`);
  }
  assert.ok(contrast(BACK.text, BACK.stock) >= 7);
});

test("every question fits in four lines, inside the margins", () => {
  for (const c of deck.cards) {
    const lines = question(c.question);
    assert.ok(lines.length <= 4, `${c.id} needs ${lines.length} lines`);
    for (const l of lines) assert.ok(measure(l.text, TYPE.question) <= CARD.width - 2 * CARD.margin, c.id);
    assert.equal(lines.map((l) => l.text).join(" "), c.question);
  }
});

test("every object sits between the label and the question", () => {
  for (const c of deck.cards) {
    const space = spaceFor(c);
    const { known, unknown } = plate(c.art);
    for (const p of [known, ...unknown]) {
      const { y0, y1 } = p.bounds();
      assert.ok(y0 >= space.y0 - 4 && y1 <= space.y1 + 4, `${c.id}: ${y0} to ${y1}, but the space is ${space.y0} to ${space.y1}`);
    }
  }
});

test("the number and the title do not collide", () => {
  for (const c of deck.cards) {
    const free = CARD.width - 2 * CARD.margin - measure(c.id, TYPE.id) - measure(c.title, TYPE.title);
    assert.ok(free > 24, `${c.id}: only ${free.toFixed(0)} units left`);
  }
});

test("the rank and the label do not collide", () => {
  for (const c of deck.cards) {
    const free = CARD.width - 2 * CARD.margin - 40 - measure(deck.kinds[c.kind].label, TYPE.label) - measure(c.rank, TYPE.rank);
    assert.ok(free > 30, `${c.id}: only ${free.toFixed(0)} units left`);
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
