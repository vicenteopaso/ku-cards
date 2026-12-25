# ADR-0006: A full deck of fifty-two

**Status:** Accepted

## Context

The first deck had twelve cards. That is enough for a CI check and too few for a deck that people keep on a desk, draw from in a retrospective or hand to a new colleague. But every extra question that is asked on every pull request makes people answer all of them badly.

## Decision

- Fifty-two cards in four suits of thirteen, ranked ace to king, so that it is also a deck people can play with.
- Suits follow the life of a change: what the diff shows, what the author knows, what the reviewer asks, what happens after the merge.
- Only three cards are asked every time. The thirteen of the Delta suit are asked only when the diff contains the thing they are about. The rest are optional.
- Within a suit, number and rank follow each other: KU-01 is the ace of Delta, KU-52 is the king of Moon.

## Alternatives

- **Stay at twelve.** Easier to learn, but a thin deck, and the questions about running and owning a change had no place.
- **As many cards as there are good questions.** No limit also means no reason to refuse a weak one. Fifty-two forces a choice.

## Consequences

- The deck is complete. A new question has to replace an old one, and by [ADR-0001](./0001-one-file-per-card.md) it then needs a new number, so a second deck is the more likely way to grow.
- The numbers were set before the first release. From 0.1.0 on they never change.
