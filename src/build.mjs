// Builds everything in dist/ from deck.json and cards/. Run it twice and you get
// the same bytes twice; CI relies on that.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { backShapes, cardShapes } from "./card.mjs";
import { loadDeck } from "./deck.mjs";
import { iconSvg, logo, smallLogo } from "./logo.mjs";
import { homePdf, SHEETS, shopPdf, spotPdf } from "./print.mjs";
import { cardSvg, printSvg } from "./svg.mjs";
import { CARD } from "./theme.mjs";

export const PNG = 600; // shown at 300 px on a sharp screen

/**
 * Online card printers take one picture per card. This is 2.75 x 3.75 inches at 600 dpi:
 * a card of 2.5 x 3.5 inches with an eighth of an inch of bleed on each side.
 */
export const PRINT_PNG = [1650, 2250];

const png = (svg, width) =>
  new Resvg(svg, { fitTo: { mode: "width", value: width }, font: { loadSystemFonts: false } }).render().asPng();

const filesFor = (name) => ({
  svg: `dist/svg/${name}.svg`,
  png: `dist/png/${name}.png`,
});

export const cardsJson = (deck) => ({
  name: deck.name,
  longName: deck.longName,
  prefix: deck.prefix,
  version: deck.version,
  author: deck.author,
  repository: deck.repository,
  tag: `${deck.tagPrefix}${deck.version}`,
  licence: deck.licence,
  suits: deck.suits,
  ranks: deck.ranks,
  kinds: deck.kinds,
  cards: deck.cards.map(({ id, number, suit, rank, title, kind, trigger, nothing, question, why, good, weak, alt, source }) => ({
    id,
    number,
    suit,
    rank,
    title,
    kind,
    ...(trigger && { trigger }),
    ...(nothing && { nothing }),
    question,
    why,
    good,
    weak,
    alt,
    source,
    files: filesFor(id),
  })),
  back: { alt: `Back of ${deck.name}. ${deck.back.picture}`, files: filesFor("back") },
});

const overviewSvg = (pictures) => {
  const [cols, gap] = [13, 40];
  const rows = Math.ceil(pictures.length / cols);
  const w = cols * CARD.width + (cols - 1) * gap;
  const h = rows * CARD.height + (rows - 1) * gap;
  const body = pictures.map(({ svg }, i) => {
    const x = (i % cols) * (CARD.width + gap);
    const y = Math.floor(i / cols) * (CARD.height + gap);
    return svg.replace("<svg ", `<svg x="${x}" y="${y}" `);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${body.join("")}</svg>`;
};

export const build = (out) => {
  const deck = loadDeck();
  rmSync(out, { recursive: true, force: true });
  for (const d of ["svg", "png", "print/png", "logo"]) mkdirSync(join(out, d), { recursive: true });
  const write = (name, data) => writeFileSync(join(out, name), data);

  const fronts = deck.cards.map((card) => ({ card, shapes: cardShapes(deck, card) }));
  const back = backShapes(deck);
  const json = cardsJson(deck);
  const pictures = [
    ...fronts.map(({ card, shapes }) => ({
      name: card.id,
      svg: cardSvg({ id: card.id, title: `${card.id} ${card.title}`, alt: card.alt }, shapes),
    })),
    { name: "back", svg: cardSvg({ id: "back", title: `Back of ${deck.name}`, alt: json.back.alt }, back) },
  ];
  for (const { name, svg } of pictures) {
    write(`svg/${name}.svg`, svg);
    write(`png/${name}.png`, png(svg, PNG));
  }
  write("overview.png", png(overviewSvg(pictures.slice(0, -1)), 2600));

  const icon = iconSvg(logo(0.92), { gap: 1.2, corner: 22 });
  write("logo/icon.svg", icon);
  write("logo/icon-512.png", png(icon, 512));
  write("logo/icon-square-180.png", png(iconSvg(logo(0.84), { gap: 1.2, corner: 0 }), 180));
  write("logo/favicon.svg", iconSvg(smallLogo(0.98), { gap: 2.2, corner: 20 }));

  const shapes = fronts.map((f) => f.shapes);
  [...fronts, { card: { id: "back" }, shapes: back }].forEach(({ card, shapes }) =>
    write(`print/png/${card.id}.png`, png(printSvg(PRINT_PNG, shapes), PRINT_PNG[0])),
  );
  const slug = deck.name.toLowerCase().replace(/ /g, "-");
  write(`print/${slug}-poker-63x88-bleed-3mm.pdf`, shopPdf(deck, shapes, back));
  write(`print/${slug}-poker-63x88-spot-mask.pdf`, spotPdf(deck, shapes, back));
  write(`print/${slug}-home-a4.pdf`, homePdf(deck, shapes, back, SHEETS.a4, "A4"));
  write(`print/${slug}-home-letter.pdf`, homePdf(deck, shapes, back, SHEETS.letter, "US Letter"));
  write("cards.json", `${JSON.stringify(json, null, 2)}\n`);
  return json;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = process.argv[2] ?? fileURLToPath(new URL("../dist", import.meta.url));
  const { cards } = build(out);
  console.log(`Built ${cards.length} cards and the back into ${out}`);
}

