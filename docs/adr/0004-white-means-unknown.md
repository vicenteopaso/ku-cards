# ADR-0004: White means unknown

**Status:** Accepted, changed in part by [ADR-0008](./0008-close-up-cards.md)

## Context

Fifty-two pictures by one hand can still look like fifty-two ideas. The deck needs a rule that a new card can follow and a test can check. The four suits must also be told apart without seeing colour.

## Decision

- Every picture is an ordinary object with one part unknown: an arch without its keystone, a bell without its clapper, a cage without its canary. What is known is engraved. The unknown part is blank white paper, and it casts no shadow on the rest. Nothing else on a card is white.
- The fine pattern behind each object is centred on the unknown part, so the whole card points to it.
- Each suit has its own ground colour and its own mark: a delta, a ring, a speech mark, a moon. The words beside the mark say when the card is asked.
- The question is the largest text on the card and stays readable at 300 px wide. Why it matters is not printed on the card: at that size it would only make the question smaller.

## Consequences

- The back follows the same rule: a rosette of fifty-two petals, one of them blank. The logo is the same flower, drawn to be read small.
- On paper the unknown part can be left unprinted, or finished in foil with the spot mask.
- Contrast, line count, margins, bleed and the white rule are tested in `test/design.test.mjs`.
