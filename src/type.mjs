import { readFileSync } from "node:fs";
import opentype from "opentype.js";
import { Path } from "./path.mjs";

const load = (file) => {
  const b = readFileSync(new URL(`../fonts/${file}`, import.meta.url));
  return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength));
};

const fonts = {
  strong: load("HostGrotesk-SemiBold.ttf"),
  plain: load("HostGrotesk-Medium.ttf"),
};

/** Places each word of a line: [word, distance from the start], and the full width. */
const words = (text, { font, size, tracking = 0 }) => {
  const face = fonts[font];
  const wide = (part) => face.getAdvanceWidth(part, size, { letterSpacing: tracking });
  const space = wide(" ");
  let x = 0;
  const placed = text.split(" ").map((word) => {
    const at = x;
    x += wide(word) + space;
    return [word, at];
  });
  return { placed, width: x - space };
};

export const measure = (text, style) => words(text, style).width;

/** Text as outlines, so it looks the same on every machine and needs no font installed. */
export const outline = (text, x, y, style) => {
  const face = fonts[style.font];
  for (const ch of text) {
    if (face.charToGlyphIndex(ch) === 0) throw new Error(`The ${style.font} font has no "${ch}"`);
  }
  const p = new Path();
  for (const [word, at] of words(text, style).placed) {
    for (const c of face.getPath(word, x + at, y, style.size, { letterSpacing: style.tracking ?? 0 }).commands) {
      if (c.type === "M") p.M(c.x, c.y);
      else if (c.type === "L") p.L(c.x, c.y);
      else if (c.type === "Q") p.Q(c.x1, c.y1, c.x, c.y);
      else if (c.type === "C") p.C(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
      else p.Z();
    }
  }
  return p;
};

const DANGLING = /^(a|an|and|at|but|if|in|of|or|the|to)$/;
const HANG = 150 ** 2; // what such a line costs: as much as one that is this much too short

/**
 * Break text into the fewest lines that fit. Among those, prefer even lines and
 * a last line that is not one short word, and avoid a line that ends on a small
 * word such as "and". "3 a.m." is never split.
 */
export const wrap = (text, style, width) => {
  const words = text.replace(/(\d) ([ap]\.m\.)/g, "$1\u00a0$2").split(" ");
  const join = (from, to) => words.slice(from, to).join(" ").replaceAll("\u00a0", " ");
  const shortest = width * 0.55;
  const best = new Map([[words.length, { lines: 0, cost: 0, breaks: [] }]]);
  for (let from = words.length - 1; from >= 0; from -= 1) {
    for (let to = from + 1; to <= words.length; to += 1) {
      const w = measure(join(from, to), style);
      if (w > width) break;
      const rest = best.get(to);
      if (!rest) continue;
      const isLast = to === words.length;
      const option = {
        lines: rest.lines + 1,
        cost: rest.cost + (isLast ? 8 * Math.max(0, shortest - w) ** 2 : (width - w) ** 2 + (DANGLING.test(words[to - 1]) ? HANG : 0)),
        breaks: [to, ...rest.breaks],
      };
      const now = best.get(from);
      if (!now || option.lines < now.lines || (option.lines === now.lines && option.cost < now.cost)) {
        best.set(from, option);
      }
    }
  }
  if (!best.has(0)) throw new Error(`"${text}" has a word too long for ${width} units`);
  return best.get(0).breaks.map((to, i, all) => join(all[i - 1] ?? 0, to));
};
