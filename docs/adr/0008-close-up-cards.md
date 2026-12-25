# ADR-0008: Close-up cards in one modern typeface

**Status:** Accepted

## Context

The first look followed old banknotes closely: a high-contrast serif, a fine wave pattern behind every object, small labels in the corners, and oxblood, bottle green, indigo and umber. The engravings were liked. The rest looked older than the subject, and the colours did not convince. The owner compared three layouts and five palettes and chose this one.

## Decision

- **Close-up.** The question stands at the top. The object is large, sits below it and is cropped by the edges of the card. Its unknown part is in full view, or fills the card.
- **One typeface, Host Grotesk,** in two weights. Large type is set closer than small type.
- **Flat grounds.** No pattern behind the object. The colours are burgundy, petrol, midnight blue and graphite, for Delta, Ring, Speech and Moon.
- **Fewer words.** A card shows its mark, rank, number and question. When to ask it and its short title are no longer printed. They stay in `cards.json`, in the alt text, in the README and in the comments of the gate.
- **Crops are chosen by eye** and kept in `engrave/crops.mjs`. The engraver cuts each object at its final size and place, with the same weight of line on every card.
- The back is set the same way, with its rosette cropped by the edges.

This replaces the second, third and fourth point of [ADR-0004](./0004-white-means-unknown.md), and the third point of [ADR-0005](./0005-engrave-from-models.md). White still means unknown, and nothing else is white.

## Alternatives

- **The old layout in the new typeface.** Safe, but the objects stay small.
- **The question as the picture,** with the object in a corner. The easiest to read, but it wastes the engravings.
- **Bright grounds with black ink.** Fresh, but white stands out less on them, and white is the point of the deck.

## Consequences

- Someone with only the paper deck cannot see when a card is asked: Ring holds three cards for every time and ten for when they apply. If that turns out to matter, the line can come back in small type at the top.
- A new object needs a crop as well as a model.
- A longer question leaves less room, so the limit is three lines.
