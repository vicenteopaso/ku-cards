// The site repeats what the deck says, in two languages. These tests keep it from falling behind.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { cardShapes } from "../src/card.mjs";
import { loadDeck } from "../src/deck.mjs";
import { shapeToSvg } from "../src/svg.mjs";

const at = (path) => new URL(`../site/${path}`, import.meta.url);
const read = (path) => readFileSync(at(path), "utf8");
const deck = loadDeck();
const pages = readdirSync(at("")).filter((f) => f.endsWith(".html"));
const cardsOf = (page) => JSON.parse(read(page).match(/^const cards = (\[.*\]);$/m)[1]);

test("site: the English page says what the cards say", () => {
  const shown = cardsOf("index.html");
  assert.equal(shown.length, deck.cards.length);
  deck.cards.forEach((card, i) => {
    const [id, , , , , question, , , , alt] = shown[i];
    assert.deepEqual([id, question, alt], [card.id, card.question, card.alt]);
  });
});

test("site: every page exists in both languages, with the same cards", () => {
  const english = pages.filter((f) => !f.endsWith(".es.html"));
  assert.deepEqual(pages.filter((f) => f.endsWith(".es.html")), english.map((f) => f.replace(".html", ".es.html")));
  const same = (page) => cardsOf(page).map(([id, rank, suit]) => [id, rank, suit]);
  assert.deepEqual(same("index.es.html"), same("index.html"));
  for (const page of pages) assert.match(read(page), page.endsWith(".es.html") ? /<html lang="es"/ : /<html lang="en"/, page);
});

test("site: every file that a page names is there, and nothing comes from another host", () => {
  for (const page of pages) {
    const text = read(page).replace(/<script>[\s\S]*?<\/script>/g, "");
    for (const [, tag, , address] of text.matchAll(/<(\w+)\b[^>]*?\s(href|src)="([^"]+)"/g)) {
      if (tag === "a" && /^(https:|mailto:)/.test(address)) continue;
      const file = address.split("#")[0];
      if (file) assert.ok(!/^\w+:|^\/\//.test(file) && existsSync(at(file)), `${page}: ${address}`);
    }
  }
  for (const { id } of deck.cards) for (const f of [`cards/${id}.webp`, `cards/es/${id}.webp`]) assert.ok(existsSync(at(f)), f);
});

test("site: each mask is the unknown part of its card", () => {
  for (const card of deck.cards) {
    const gaps = cardShapes(deck, card).filter((s) => s.isGap).map((s) => shapeToSvg({ ...s, fill: "#101420" }));
    assert.ok(gaps.length, card.id);
    assert.equal(
      read(`masks/${card.id}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 630 880"><path fill="#fff" d="M0 0h630v880H0z"/>${gaps.join("")}</svg>\n`,
      card.id,
    );
  }
});

test("site: the middle card of the hand is face down and turns by itself", () => {
  for (const page of ["index.html", "index.es.html"]) {
    const text = read(page);
    assert.match(text, /list\.map\(\(n, i\) => \(i === 2 \? down\(n\)/, page);
    assert.match(text, /setTimeout\(face, GLANCE\)/, page);
  }
});

test("site: the list for a printed deck is not an order, asks for consent and has an end", () => {
  for (const [page, order, promise] of [
    ["index.html", /not an order/, /not a promise/],
    ["index.es.html", /No es un pedido/, /no es una promesa/],
  ]) {
    const part = read(page).match(/<section class="band wait"[\s\S]*?<\/section>/)[0];
    assert.match(part, order);
    assert.match(part, promise);
    assert.match(part, /<input id="agree"[^>]*type="checkbox"[^>]*required/);
    assert.doesNotMatch(part, /\schecked/);
  }
  assert.match(read("privacy.html"), /on 31 December 2027 at the latest/);
  assert.match(read("privacy.es.html"), /como máximo, el 31 de diciembre de 2027/);
});

test("site: the hand stays still when motion is reduced", () => {
  for (const page of ["index.html", "index.es.html"])
    assert.match(read(page), /@media\(prefers-reduced-motion:reduce\)\{\.fan \.card,[^}]*--up:0px!important;--aside:0deg!important/, page);
});
