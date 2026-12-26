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

test("site: the hand shows one card of each colour", () => {
  for (const page of ["index.html", "index.es.html"]) {
    const text = read(page);
    const source = text.match(/^function deal\([\s\S]*?^\}$/m)[0];
    const [, reviews] = JSON.parse(text.match(/^const \[sets, reviews\] = (\[.*\]);$/m)[1]);
    const deal = new Function(`return ${source}`)();
    const suit = new Map(cardsOf(page).map(([id, , name]) => [Number(id.slice(3)), name]));
    for (let i = 0; i < 500; i += 1) {
      const { fan } = deal([], reviews);
      assert.equal(new Set(fan).size, 5, page);
      const shown = fan.filter((_, at) => at !== 2).map((n) => suit.get(n));
      assert.deepEqual(shown.sort(), ["delta", "moon", "ring", "speech"], page);
    }
  }
});

test("site: the buttons under a card do not move with its words", () => {
  for (const page of ["index.html", "index.es.html"]) {
    const text = read(page);
    // the words scroll inside a part of their own, and the buttons come after it
    assert.match(text, /<div class="say" id="say"[^>]*>(?:(?!<div)[\s\S])*?<\/div>\s*<div class="nav">/, page);
    assert.match(text, /\.txt\{[^}]*height:0;min-height:100%\}\.say\{flex:1;min-height:0;overflow:auto\}/, page);
    assert.match(text, /\.nav\{position:sticky;bottom:0;/, page);
  }
});

test("site: the ledger is explained, and its sample is said to be invented", () => {
  for (const [page, whole, stays, invented] of [
    ["index.html", /In a public repository, that is the whole world/, /The check refuses changes to older entries/, /with invented entries/],
    ["index.es.html", /En un repositorio público, eso es todo el mundo/, /El control rechaza los cambios en entradas anteriores/, /con entradas inventadas/],
  ]) {
    const part = read(page).match(/<section class="band ledger"[\s\S]*?<\/section>/)[0];
    for (const words of [whole, stays, invented]) assert.match(part, words, page);
    assert.match(read(page), /"ledger": true/, page);
  }
});

test("site: every link has the same underline, and buttons change softly", () => {
  const css = read("site.css");
  assert.match(css, /^a,\.repo b\{--at:100%;--rest:color-mix\([^}]*transition:background-size \.35s/m);
  assert.match(css, /^\.act,\.chips button,\.code button,\.x\{transition:background-color/m);
  assert.match(css, /@media\(prefers-reduced-motion:reduce\)\{[^@]*\*::after\{animation:none!important;transition:none!important\}/);
  // the browser's own underline comes back only where backgrounds are not drawn
  for (const name of ["site.css", ...pages.filter((p) => p.endsWith(".html"))]) {
    assert.ok((read(name).match(/text-decoration(?!:none)/g) ?? []).length <= (name === "site.css" ? 1 : 0), name);
  }
});

test("site: the install prompt is whole, the same in both languages, and can be read", () => {
  const prompts = ["index.html", "index.es.html"].map((page) => {
    const part = read(page).match(/<div class="do agent">[\s\S]*?<\/details>/)[0];
    assert.match(part, /<button class="act" type="button" data-copy="prompt">/, page);
    assert.match(part, /<details><summary>/, page);
    return part.match(/<code id="prompt" lang="en">([\s\S]*?)<\/code>/)[1];
  });
  assert.equal(prompts[0], prompts[1]);
  for (let step = 1; step <= 9; step += 1) assert.match(prompts[0], new RegExp(`^## ${step}\\. `, "m"));
  assert.match(prompts[0], /Never push to the default branch, and never merge/);
  assert.doesNotMatch(prompts[0], /<(?!\/?$)[a-z]/i); // escaped, so nothing in it becomes part of the page
});

test("site: it says where to report a problem and how to contribute", () => {
  const gate = "https://github.com/vicenteopaso/ku-cards-gate";
  for (const page of ["index.html", "index.es.html"]) {
    const part = read(page).match(/<div class="do" id="feedback">[\s\S]*?<\/ul><\/div>/)[0];
    assert.ok(part.includes(`"${gate}/issues/new/choose"`), page);
    assert.ok(part.includes(`"${gate}/blob/main/CONTRIBUTING.md"`), page);
  }
});

test("site: the setup has three choices, the same in both languages", () => {
  const codes = ["index.html", "index.es.html"].map((page) => {
    const html = read(page);
    const tabs = [...html.matchAll(/role="tab" id="[\w-]+" aria-controls="([\w-]+)"/g)].map((m) => m[1]);
    assert.deepEqual(tabs, ["on-github", "on-gitlab", "on-other"], page);
    // hidden only by the script, so that all three are there without it
    assert.match(html, /<div class="tabs" role="tablist" aria-label="[^"]+" hidden>/, page);
    return tabs.map((id) => {
      const panel = html.split(`<div class="panel" id="${id}">`)[1];
      assert.ok(panel, `${page}: ${id}`);
      const code = panel.match(/<code>([^<]*ku-cards-gate[^<]*)<\/code><\/pre>/)[1];
      assert.match(code, /v0\.1\.0/, `${page}: ${id}`);
      return code;
    });
  });
  assert.deepEqual(codes[0], codes[1]);
});
