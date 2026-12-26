import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { logo, smallLogo } from "../src/logo.mjs";

const file = (name) => readFileSync(new URL(`../dist/logo/${name}`, import.meta.url));

test("logo: a petal for each card, a ring for each suit, and one white petal", () => {
  const petals = (shapes) => shapes.reduce((sum, s) => sum + s.count, 0);
  assert.equal(petals(logo()), 52);
  assert.equal(petals(smallLogo()), 24);
  assert.deepEqual(logo().map((s) => s.suit ?? "blank"), ["moon", "blank", "speech", "ring", "delta"]);
  for (const name of ["icon.svg", "favicon.svg"]) {
    const svg = String(file(name));
    assert.equal(svg.match(/#FFFFFF/g).length, 1, name);
    assert.match(svg, /aria-label="KU Cards"/, name);
    assert.doesNotMatch(svg, /<(script|text|image)/, name);
  }
});

test("logo: the pictures have the promised size", () => {
  for (const [name, size] of [["icon-512.png", 512], ["icon-square-180.png", 180]]) {
    assert.deepEqual([file(name).readUInt32BE(16), file(name).readUInt32BE(20)], [size, size], name);
  }
});
