// Writes the table of cards into README.md, so the questions there cannot go stale.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { loadDeck } from "./deck.mjs";

const file = new URL("../README.md", import.meta.url);

export const withTable = (readme, deck) => {
  const table = [
    "| Card | Rank | Question | Asked |",
    "| --- | --- | --- | --- |",
    ...deck.cards.map(
      (c) => `| [${c.id}](./${c.source}) | ${deck.suits[c.suit].name} ${c.rank} | ${c.question} | ${deck.kinds[c.kind].label} |`,
    ),
  ].join("\n");
  return readme.replace(
    /(<!-- cards:start -->)[\s\S]*?(<!-- cards:end -->)/,
    (_, start, end) => `${start}\n\n${table}\n\n${end}`,
  );
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(file, withTable(readFileSync(file, "utf8"), loadDeck()));
}
