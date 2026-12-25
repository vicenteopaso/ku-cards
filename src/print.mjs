import { path } from "./path.mjs";
import { Pdf } from "./pdf.mjs";
import { CARD } from "./theme.mjs";

const { width: W, height: H, bleed: B } = CARD;
const MM = [W / 10, H / 10];
const BLEED_BOX = { x0: -B, y0: -B, x1: W + B, y1: H + B };

export const SHEETS = { a4: [210, 297], letter: [215.9, 279.4] };

const about = (deck, what) => ({
  title: `${deck.name} ${deck.version}: ${what}`,
  author: deck.author,
  subject: `${deck.longName}. Licence: ${deck.licence.id} with an additional permission. ${deck.licence.summary}`,
});

/** One card per page with bleed, fronts first and the back last, for a print shop. */
export const shopPdf = (deck, fronts, back) => {
  const pdf = new Pdf(about(deck, "single cards, 63 x 88 mm with 3 mm bleed"));
  const size = [MM[0] + (2 * B) / 10, MM[1] + (2 * B) / 10];
  for (const shapes of [...fronts, back]) {
    pdf.page(size, [{ drawing: pdf.drawing(shapes, BLEED_BOX), x: B / 10, y: B / 10 }], { trim: B / 10 });
  }
  return pdf.bytes();
};

/**
 * The unknown part of every card, alone and in black, on the same pages as the
 * print shop file. A printer uses it as the plate for foil or raised varnish.
 */
export const spotPdf = (deck, fronts, back) => {
  const pdf = new Pdf(about(deck, "spot finish mask for the unknown parts"));
  const size = [MM[0] + (2 * B) / 10, MM[1] + (2 * B) / 10];
  for (const shapes of [...fronts, back]) {
    const mask = shapes.filter((s) => s.isGap).map((s) => ({ ...s, fill: "#000000" }));
    pdf.page(size, [{ drawing: pdf.drawing(mask, BLEED_BOX), x: B / 10, y: B / 10 }], { trim: B / 10 });
  }
  return pdf.bytes();
};

/** Where nine cards go on a sheet, with the cut lines between and around them. */
export const layout = ([w, h]) => {
  const left = (w - 3 * MM[0]) / 2;
  const top = (h - 3 * MM[1]) / 2;
  return { left, top };
};

const cutLines = ([w, h], { left, top }, rows) => {
  const line = (x0, y0, x1, y1) => ({
    path: path().M(x0 * 10, y0 * 10).L(x1 * 10, y1 * 10),
    stroke: "#000000",
    width: 1,
  });
  const reach = 5; // mm of line outside the cards, clear of the bleed
  const bottom = top + rows * MM[1];
  const lines = [];
  for (let c = 0; c <= 3; c += 1) {
    const x = left + c * MM[0];
    lines.push(line(x, Math.max(0, top - reach - 1), x, Math.min(h, bottom + reach + 1)));
  }
  for (let r = 0; r <= rows; r += 1) {
    const y = top + r * MM[1];
    lines.push(line(Math.max(0, left - reach - 1), y, Math.min(w, left + 3 * MM[0] + reach + 1), y));
  }
  return lines;
};

/** Nine cards to a sheet for a home printer. Each sheet of fronts is followed by its backs. */
export const homePdf = (deck, fronts, back, size, name) => {
  const pdf = new Pdf(about(deck, `home printing on ${name}`));
  const backDrawing = pdf.drawing(back, BLEED_BOX);
  const drawings = fronts.map((shapes) => pdf.drawing(shapes, BLEED_BOX));
  const at = layout(size);
  const edge = 20; // 2 mm of colour past the outer cut, so a small slip leaves no white edge
  const place = (drawing, i, count) => {
    const [c, r] = [i % 3, Math.floor(i / 3)];
    const rows = Math.ceil(count / 3);
    const clip = {
      x0: c === 0 ? -edge : 0,
      x1: c === 2 ? W + edge : W,
      y0: r === 0 ? -edge : 0,
      y1: r === rows - 1 ? H + edge : H,
    };
    return { drawing, x: at.left + c * MM[0], y: at.top + r * MM[1], clip };
  };
  for (let i = 0; i < drawings.length; i += 9) {
    const group = drawings.slice(i, i + 9);
    const rows = Math.ceil(group.length / 3);
    pdf.page(size, group.map((d, j) => place(d, j, group.length)), { shapes: cutLines(size, at, rows) });
    // Always a full sheet of backs: turned over, the first place lies behind the last.
    pdf.page(size, Array.from({ length: 9 }, (_, j) => place(backDrawing, j, 9)));
  }
  return pdf.bytes();
};
