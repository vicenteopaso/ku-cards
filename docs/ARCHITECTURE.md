# Architecture

What the parts are and which may use which. `sdd.yaml` has the same in a form that machines read, and wins if they differ.

## The parts

```mermaid
flowchart LR
  O[engrave/<br>models of objects] -->|by hand, minutes| P[plates/]
  C[cards/, deck.json] --> B[src/<br>the build]
  P --> B
  F[fonts/] --> B
  B --> D[dist/<br>pictures, print files, cards.json]
  D -->|cards.json, at a version| G[ku-cards-gate]
  D --> W[ku-cards-site]
```

| Part | Does | May use |
| --- | --- | --- |
| `cards/`, `deck.json` | Hold every word of the deck, one file for each card | nothing |
| `engrave/` | Turns models of objects into the lines in `plates/` | its own files |
| `src/` | Reads the cards, plates and fonts, and writes `dist/` and the table in the README | its own files |
| `scripts/` | Check the documents, links, versions, secrets and pull requests | nothing |

The linter refuses an import from one part into another.

## Inside the build

The build goes in one direction: `source.mjs` reads a card, `deck.mjs` joins the deck, `layout.mjs` and `card.mjs` turn it into a list of shapes, and `svg.mjs` and `pdf.mjs` write that same list. Screen and print cannot differ, because neither has a drawing of its own ([ADR-0002](./adr/0002-commit-the-built-files.md)). Only `source.mjs`, `deck.mjs`, `art.mjs`, `type.mjs` and the files that you run touch the disk.

## Where does it go?

| You have | It goes in |
| --- | --- |
| A better question | Its file in `cards/`, then `npm run build` |
| A new object | `engrave/objects/`, with its crop in `engrave/crops.mjs` |
| A colour or size of the cards | `src/theme.mjs` |
| Anything about the check or the website | [Their own repositories](./adr/0010-three-repositories.md) |
