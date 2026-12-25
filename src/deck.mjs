import { readFileSync } from "node:fs";
import { loadCards } from "./source.mjs";

const root = new URL("../", import.meta.url);

export const idOf = (deck, number) => `${deck.prefix}-${String(number).padStart(2, "0")}`;

export const altText = (deck, card) =>
  `${deck.name} ${card.id}, ${card.rank} of the ${deck.suits[card.suit].name} suit: ${card.title.replace(/\.$/, "")}. ${card.question} ` +
  `${deck.kinds[card.kind].label}. Picture: ${card.picture}`;

export const loadDeck = () => {
  const deck = JSON.parse(readFileSync(new URL("deck.json", root), "utf8"));
  const cards = loadCards().map(({ file, ...card }) => {
    if (!deck.kinds[card.kind]) throw new Error(`${file}: unknown kind "${card.kind}"`);
    const { suit } = deck.kinds[card.kind];
    const place = card.number - 1;
    const names = Object.keys(deck.suits);
    if (names[Math.floor(place / deck.ranks.length)] !== suit) throw new Error(`${file}: number ${card.number} is not in the suit "${suit}"`);
    const rank = deck.ranks[place % deck.ranks.length];
    const full = { id: idOf(deck, card.number), suit, rank, ...card, source: `cards/${file}` };
    return { ...full, alt: altText(deck, full) };
  });
  const ids = new Set(cards.map((c) => c.id));
  if (ids.size !== cards.length) throw new Error("Two cards share a number");
  return { ...deck, cards };
};
