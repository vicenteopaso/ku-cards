# ADR-0001: One text file per card, and numbers that never change meaning

**Status:** Accepted

## Context

The same question appears as text, in a picture, in print, in alt text and in the gate's comment. Copies drift. People will also refer to a card by its number, in pull requests that stay readable for years.

## Decision

- Each card is one file in `cards/`. Everything else is built from it, including the alt text.
- The name, the `KU` prefix and the version live in `deck.json` only.
- A number keeps its purpose forever. Wording may improve. `test/frozen-ids.json` fails the build if a number is removed or given to another question.
- A card names what triggers it (`trigger: dependency`). How to detect that is the gate's business, not the card's.

## Consequences

- One edit changes every output.
- A bad card can be retired but its number is spent.
- The front matter allows only `key: value` lines, so no YAML library is needed. Longer texts would need another format.
