import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { cardsJson } from "../src/build.mjs";
import { plates } from "../src/art.mjs";
import { loadDeck } from "../src/deck.mjs";
import { parseCard } from "../src/source.mjs";
import { withTable } from "../src/readme.mjs";

const deck = loadDeck();
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");

test("a number, once given, keeps its meaning forever", () => {
  const now = new Map(deck.cards.map((c) => c.source.match(/(\d+)-(.+)\.md$/).slice(1)));
  for (const [number, slug] of Object.entries(JSON.parse(read("test/frozen-ids.json")))) {
    assert.equal(now.get(number), slug, `card ${number} was removed or given to another question`);
  }
});

test("every question is one question", () => {
  for (const c of deck.cards) assert.equal(c.question.indexOf("?"), c.question.length - 1, c.id);
});

test("a full deck: four suits of thirteen, ace to king", () => {
  assert.equal(deck.cards.length, 52);
  for (const suit of Object.keys(deck.suits)) {
    assert.deepEqual(deck.cards.filter((c) => c.suit === suit).map((c) => c.rank), deck.ranks, suit);
  }
});

test("only three cards are asked every time, and each trigger has one card", () => {
  assert.equal(deck.cards.filter((c) => c.kind === "always").length, 3);
  const triggers = deck.cards.map((c) => c.trigger).filter(Boolean);
  assert.equal(new Set(triggers).size, triggers.length);
  assert.equal(triggers.length, 13);
});

test("no two cards ask the same thing", () => {
  for (const key of ["question", "title", "art", "picture"]) {
    assert.equal(new Set(deck.cards.map((c) => c[key].toLowerCase())).size, deck.cards.length, key);
  }
});

test("alt text says what the card asks, when, and what the picture shows", () => {
  for (const c of deck.cards) {
    for (const part of [c.id, c.rank, c.question, c.picture, deck.kinds[c.kind].label]) assert.ok(c.alt.includes(part), c.id);
  }
});

test("versions agree, and the licence travels with cards.json", () => {
  const json = cardsJson(deck);
  assert.equal(JSON.parse(read("package.json")).version, deck.version);
  assert.match(read("CHANGELOG.md"), new RegExp(`## \\[${deck.version.replaceAll(".", "\\.")}\\]`));
  assert.equal(json.licence.id, "CC-BY-NC-4.0");
  assert.equal(json.licence.additionalPermission, "ADDITIONAL-PERMISSION.md");
  assert.equal(json.tag, `v${deck.version}`);
});

test("a broken card file is refused with the reason", () => {
  const good = read(deck.cards[0].source);
  assert.throws(() => parseCard(good.replace(/^why: .*$/m, ""), "01-x.md"), /cannot read the line/);
  assert.throws(() => parseCard(good.replace(/^why: .*\n/m, ""), "01-x.md"), /"why" is missing/);
  assert.throws(() => parseCard(good.replace(/^why:/m, "reason:"), "01-x.md"), /unknown field "reason"/);
  assert.throws(() => parseCard(good, "02-x.md"), /name and number differ/);
  assert.throws(() => parseCard(good.replace(/^trigger: .*\n/m, ""), "01-x.md"), /need a trigger/);
});

test("every card has its own plate, and every plate has a card", () => {
  assert.deepEqual(deck.cards.map((c) => c.art).sort(), [...plates].sort());
});

test("the table in the README is up to date", () => {
  assert.equal(withTable(read("README.md"), deck), read("README.md"));
});

test("no page calls the cards open source", () => {
  for (const f of ["README.md", "LICENSE.md", "ADDITIONAL-PERMISSION.md", "CONTRIBUTING.md", "package.json", "dist/cards.json"]) {
    assert.doesNotMatch(read(f), /open.source/i, f);
  }
});
