// Where things sit on a card: a line with the mark, the rank and the number, then the
// question, then the object, which is cropped by the edges.

import { CARD, TYPE } from "./theme.mjs";
import { measure, wrap } from "./type.mjs";

const { width: W, margin: M } = CARD;

export const HEAD = { baseline: 71, mark: { x: M, y: 47, size: 26 }, rank: M + 40 };

const FIRST = 145; // baseline of the first line of the question
const MEASURE = W - 2 * M - 2;

export const question = (text) =>
  wrap(text, TYPE.question, MEASURE).map((t, i) => ({ text: t, y: FIRST + i * TYPE.question.leading }));

/** The boxes that the words of a question fill. The object keeps clear of them. */
export const wordsOf = (text) =>
  question(text).map((l) => ({ x0: M, y0: l.y - 34, x1: M + measure(l.text, TYPE.question), y1: l.y + 12 }));
