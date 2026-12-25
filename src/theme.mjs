// One place for colour, size and type. Units are tenths of a millimetre,
// so a poker card (63 x 88 mm) is 630 x 880.

export const CARD = { width: 630, height: 880, bleed: 30, radius: 30, margin: 50 };

export const GAP = "#FFFFFF"; // what is not known: nothing else in the deck is white

/** One deep ground for each suit. `line` engraves and writes; `ground` draws the fine pattern behind. */
export const INKS = {
  delta: { stock: "#4B0F1E", ground: "#742637", line: "#FFC9BC" },
  ring: { stock: "#0A3933", ground: "#17594F", line: "#C6EBD3" },
  speech: { stock: "#221F4D", ground: "#3E3A7C", line: "#D4D0FF" },
  moon: { stock: "#38220F", ground: "#5D4022", line: "#FBD9A6" },
};

/** The back belongs to no kind, so it has a ground of its own. */
export const BACK = { stock: "#17131F", ground: "#3A3247", text: "#EFE6F2" };

export const TYPE = {
  question: { font: "display", size: 58, leading: 62 },
  id: { font: "display", size: 38 },
  rank: { font: "display", size: 46 },
  title: { font: "text", size: 26 },
  label: { font: "text", size: 26 },
};
