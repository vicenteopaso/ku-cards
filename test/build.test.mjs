import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { Resvg } from "@resvg/resvg-js";
import { build, PNG, PRINT_PNG } from "../src/build.mjs";
import { compare, filesIn } from "../src/check.mjs";
import { contentOf } from "../src/pdf.mjs";
import { backShapes, cardShapes } from "../src/card.mjs";
import { loadDeck } from "../src/deck.mjs";
import { layout, SHEETS } from "../src/print.mjs";
import { printSvg } from "../src/svg.mjs";

const [one, two] = [0, 1].map(() => mkdtempSync(join(tmpdir(), "ku-cards-test-")));
const json = build(one);
build(two);
after(() => [one, two].forEach((d) => rmSync(d, { recursive: true, force: true })));

const pt = (mm) => (mm * 72) / 25.4;
const boxes = (file, name) =>
  [...readFileSync(join(one, file), "latin1").matchAll(new RegExp(`/${name} \\[([^\\]]+)\\]`, "g"))].map((m) =>
    m[1].split(" ").map(Number),
  );
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} is not ${b}`);

test("two builds give the same bytes", () => {
  assert.deepEqual(compare(one, two), []);
});

test("every file named in cards.json exists", () => {
  const built = new Set(filesIn(one).map((f) => `dist/${f}`));
  for (const { files } of [...json.cards, json.back]) for (const f of Object.values(files)) assert.ok(built.has(f), f);
});

test("PNG files have the promised width and the shape of a poker card", () => {
  for (const { id } of json.cards) {
    const b = readFileSync(join(one, "png", `${id}.png`));
    assert.equal(b.readUInt32BE(16), PNG);
    assert.ok(Math.abs(b.readUInt32BE(20) - (PNG * 88) / 63) <= 1);
  }
});

test("SVG files carry their alt text and need no font", () => {
  for (const { id } of json.cards) {
    const svg = readFileSync(join(one, "svg", `${id}.svg`), "utf8");
    assert.match(svg, /role="img"/);
    assert.match(svg, /<desc id="[^"]+">[^<]{60,}<\/desc>/);
    assert.doesNotMatch(svg, /<text|font-family|href=/);
  }
});

test("the same drawing packed differently still counts as the same file, a changed one does not", () => {
  const file = readFileSync(join(one, "print/ku-cards-poker-63x88-spot-mask.pdf"));
  assert.match(contentOf(file), /re|l\n/);
  assert.notEqual(contentOf(file), contentOf(readFileSync(join(one, "print/ku-cards-home-a4.pdf"))));
});

test("print shop file: 53 pages, 63 x 88 mm trim, 3 mm bleed on each side", () => {
  const file = "print/ku-cards-poker-63x88-bleed-3mm.pdf";
  const [media, trim] = [boxes(file, "MediaBox"), boxes(file, "TrimBox")];
  assert.equal(media.length, 53);
  media.forEach((m, i) => {
    near(m[2], pt(69));
    near(m[3], pt(94));
    near(trim[i][0], pt(3));
    near(trim[i][2] - trim[i][0], pt(63));
    near(trim[i][3] - trim[i][1], pt(88));
  });
});

test("pictures for online printers: every front and the back, at the promised size", () => {
  const names = [...json.cards.map((c) => c.id), "back"].map((n) => `print/png/${n}.png`).sort();
  assert.deepEqual(filesIn(one).filter((f) => f.startsWith("print/png/")), names);
  for (const name of names) {
    const b = readFileSync(join(one, name));
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], PRINT_PNG, name);
  }
});

test("pictures for online printers: solid colour in all four corners, past the cut", () => {
  const deck = loadDeck();
  for (const shapes of [...deck.cards.map((c) => cardShapes(deck, c)), backShapes(deck)]) {
    const { pixels, width, height } = new Resvg(printSvg([165, 225], shapes)).render();
    for (const [x, y] of [[0, 0], [width - 1, 0], [0, height - 1], [width - 1, height - 1]]) {
      assert.equal(pixels[(y * width + x) * 4 + 3], 255);
    }
    const ground = [1, 3, 5].map((i) => parseInt(shapes[0].fill.slice(i, i + 2), 16));
    assert.deepEqual([...pixels.subarray(0, 3)], ground);
  }
});

test("home sheets: every sheet has nine backs, also the last one, so no card has a blank back", () => {
  for (const name of Object.keys(SHEETS)) {
    const content = contentOf(readFileSync(join(one, `print/ku-cards-home-${name}.pdf`)));
    const calls = [...content.matchAll(/\/(\w+) Do\b/g)].map((m) => m[1]);
    const uses = calls.reduce((n, id) => n.set(id, (n.get(id) ?? 0) + 1), new Map());
    assert.equal(Math.max(...uses.values()), 6 * 9, name);
  }
});

test("home sheets: right paper size, cards at full size, inside the printable area", () => {
  for (const [name, [w, h]] of Object.entries(SHEETS)) {
    const media = boxes(`print/ku-cards-home-${name}.pdf`, "MediaBox");
    assert.equal(media.length, 12);
    near(media[0][2], pt(w));
    near(media[0][3], pt(h));
    const { left, top } = layout([w, h]);
    assert.ok(left >= 6 && top >= 6, `${name}: ${left} mm and ${top} mm of margin`);
  }
});
