# ADR-0003: Free to use, not to sell

**Status:** Accepted. The wording has **not been reviewed by a lawyer**.

## Context

People should use the cards for whatever they find useful, at work too. Nobody should sell the deck. If only the artwork were protected, anyone could sell a deck with these questions and their own pictures. A plain non-commercial licence, on the other hand, would leave companies unsure whether they may run the gate.

## Decision

- The whole deck is under CC BY-NC 4.0: questions, all other card text, pictures, print files and `cards.json`. The official licence text is in `LICENSES/`, unchanged.
- [`ADDITIONAL-PERMISSION.md`](../../ADDITIONAL-PERMISSION.md) allows anyone, including companies, to use the cards internally and in their own repositories, CI and pull requests, and to print them for their own team. It is a separate file, so the licence text stays intact.
- Selling the cards, or products made from them, needs written permission from Vicente Opaso.
- The build scripts are MIT. `src/art.mjs` is the exception: it is the drawing.
- The cards are described as "free to use, not to sell". A non-commercial licence does not meet the usual definition of open source, so that term is not used for them.

## Consequences

- `cards.json` names its licence and the additional permission, so both travel with every copy.
- The gate's own code is MIT, but the `cards.json` inside it is not. That repository has to say so.
- Some companies refuse anything marked non-commercial without reading further. The additional permission is there to be shown to them.
- A lawyer should read the additional permission before anyone relies on it for something that matters.
