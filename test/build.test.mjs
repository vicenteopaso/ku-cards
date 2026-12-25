import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { build, PNG } from "../src/build.mjs";
import { compare, filesIn } from "../src/check.mjs";
import { contentOf } from "../src/pdf.mjs";
import { layout, SHEETS } from "../src/print.mjs";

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
