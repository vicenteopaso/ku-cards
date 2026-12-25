// Reads the card files. This is the only place that knows their format.

import { readFileSync, readdirSync } from "node:fs";

const folder = new URL("../cards/", import.meta.url);

const REQUIRED = ["number", "title", "kind", "question", "why", "good", "weak", "art", "picture"];
const OPTIONAL = ["trigger", "nothing"];

/** Front matter with one `key: value` per line. Nothing else is allowed, so nothing can be misread. */
export const parseCard = (text, file) => {
  const lines = text.trim().split("\n");
  if (lines[0] !== "---" || lines.at(-1) !== "---") throw new Error(`${file}: must start and end with ---`);
  const card = {};
  for (const l of lines.slice(1, -1)) {
    const m = /^([a-z]+): (.+)$/.exec(l);
    if (!m) throw new Error(`${file}: cannot read the line "${l}"`);
    const [, key, value] = m;
    if (![...REQUIRED, ...OPTIONAL].includes(key)) throw new Error(`${file}: unknown field "${key}"`);
    if (key in card) throw new Error(`${file}: "${key}" appears twice`);
    card[key] = value.trim();
  }
  for (const key of REQUIRED) if (!card[key]) throw new Error(`${file}: "${key}" is missing`);
  card.number = Number(card.number);
  if (!Number.isInteger(card.number) || card.number < 1) throw new Error(`${file}: "number" must be a whole number`);
  if (!file.startsWith(String(card.number).padStart(2, "0"))) throw new Error(`${file}: name and number differ`);
  if ((card.kind === "triggered") !== Boolean(card.trigger)) {
    throw new Error(`${file}: triggered cards need a trigger, and only they may have one`);
  }
  return card;
};

export const loadCards = () =>
  readdirSync(folder)
    .filter((f) => f.endsWith(".md"))
    .sort()
    .map((file) => ({ ...parseCard(readFileSync(new URL(file, folder), "utf8"), file), file }));
