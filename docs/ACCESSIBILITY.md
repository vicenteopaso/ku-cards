# Accessibility

The cards aim at a contrast of 7:1. Accessibility never gets worse to make something faster or prettier (CONSTITUTION-12).

## Rules

- Every card has a text that says the same: what it asks, when, and what the picture shows. It is written in the card's file, and is in `cards.json` and in every SVG.
- Suits differ in their symbol and not only in their colour.
- The print files are not tagged for screen readers. `cards.json` is the way to read the deck without seeing it.

## What checks it

| Check | Finds |
| --- | --- |
| `npm test` | Contrast on the cards, alt text, suits that differ only in colour |
| A person | Whether the words make sense, and whether a card is readable 300 px wide |
