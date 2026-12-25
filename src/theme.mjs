// One place for colour, size and type. Units are tenths of a millimetre,
// so a poker card (63 x 88 mm) is 630 x 880.

export const CARD = { width: 630, height: 880, bleed: 30, radius: 30, margin: 50 };

export const GAP = "#FFFFFF"; // what is not known: nothing else in the deck is white

/**
 * One deep, quiet ground for each suit: burgundy, petrol, midnight and graphite.
 * `line` engraves and writes.
 */
export const INKS = {
  delta: { stock: "#4C1026", line: "#FBC4CB" },
  ring: { stock: "#07363F", line: "#AEE3E4" },
  speech: { stock: "#12264F", line: "#BCD1FF" },
  moon: { stock: "#1E212A", line: "#CDD3E3" },
};

/** The back belongs to no suit, so it has a ground of its own. */
export const BACK = { stock: "#101420", text: "#E3E6F2" };

/** `tracking` is in shares of the size: large type is set closer than small type. */
export const TYPE = {
  question: { font: "strong", size: 46, leading: 50, tracking: -0.035 },
  rank: { font: "strong", size: 34, tracking: -0.02 },
  id: { font: "plain", size: 25, tracking: -0.005 },
};
