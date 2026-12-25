// Where things sit on a card. The engraver reads this too, so that every object is
// cut to the size of the space its question leaves.

import { loadCards } from "./source.mjs";
import { CARD, TYPE } from "./theme.mjs";
import { wrap } from "./type.mjs";

const { width: W, height: H, margin: M } = CARD;

export const question = (text) => {
  const lines = wrap(text, TYPE.question, W - 2 * M);
  const last = H - 118;
  return lines.map((t, i) => ({ text: t, y: last - (lines.length - 1 - i) * TYPE.question.leading }));
};

/** The space between the label and the question. */
export const spaceFor = (card) => ({
  x0: 42,
  y0: 98,
  x1: W - 42,
  y1: question(card.question)[0].y - TYPE.question.size * 0.76 - 30,
});

export const artBox = (plate) => {
  const card = loadCards().find((c) => c.art === plate);
  if (!card) throw new Error(`No card uses the plate "${plate}"`);
  return spaceFor(card);
};
