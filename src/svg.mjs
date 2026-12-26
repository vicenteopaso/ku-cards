import { CARD } from "./theme.mjs";
import { trim } from "./card.mjs";

export const escapeXml = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export const shapeToSvg = (s) => {
  const a = [`d="${s.path.toSvg()}"`, `fill="${s.fill ?? "none"}"`];
  if (s.rule) a.push(`fill-rule="${s.rule}"`);
  if (s.stroke) {
    a.push(`stroke="${s.stroke}"`, `stroke-width="${s.width}"`);
    if (s.cap && s.cap !== "butt") a.push(`stroke-linecap="${s.cap}"`);
    if (s.join) a.push(`stroke-linejoin="${s.join}"`);
    if (s.dash) a.push(`stroke-dasharray="${s.dash.join(" ")}"`);
  }
  return `<path ${a.join(" ")}/>`;
};

/**
 * One card for a printer that takes pictures: square corners, and colour past the cut.
 * The box is as high as the card with its bleed and has the shape of `size`.
 */
export const printSvg = ([w, h], shapes) => {
  const { width, height, bleed } = CARD;
  const tall = height + 2 * bleed;
  const wide = (tall * w) / h;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${(width - wide) / 2} ${-bleed} ${wide} ${tall}" width="${w}" height="${h}">`,
    ...shapes.map(shapeToSvg),
    "</svg>",
  ].join("\n");
};

/** One card, cut to its trimmed size with round corners. */
export const cardSvg = ({ id, title, alt }, shapes) => {
  const { width, height } = CARD;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="${id}-title ${id}-desc">`,
    `<title id="${id}-title">${escapeXml(title)}</title>`,
    `<desc id="${id}-desc">${escapeXml(alt)}</desc>`,
    `<clipPath id="${id}-trim"><path d="${trim.toSvg()}"/></clipPath>`,
    `<g clip-path="url(#${id}-trim)">`,
    ...shapes.map(shapeToSvg),
    "</g>",
    "</svg>",
    "",
  ].join("\n");
};
