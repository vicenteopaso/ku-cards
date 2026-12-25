# Contributing

Corrections, sharper wording and better pictures are welcome. Open an issue before proposing a new card: the deck is full, so a new question has to be better than one that is there.

## Set up

Node 22 or later. CI uses the version in `.nvmrc`.

```bash
npm ci
npm run build
npm run verify
```

## How a change starts

Typos and sharper wording: open a pull request. A different question, a new picture or a new file starts with a [spec](./docs/specs/README.md). The rules that hold for every change are in the [constitution](./docs/CONSTITUTION.md). Agents start with [AGENTS.md](./AGENTS.md).

Work on a branch. The title of a pull request looks like `fix: shorten the question on KU-22`, and CI checks that the sections of the template are there.

Optional: `git config core.hooksPath .husky` looks for secrets before each commit.

## Change a card

1. Edit its file in `cards/`. One `key: value` per line; the fields are the ones you see there.
2. Run `npm run build` and look at the picture at 300 px wide.
3. Commit the source and `dist/` together. CI builds again and fails if they differ.

Keep the purpose of a card. If the question should be about something else, it needs a new number ([ADR-0001](./docs/adr/0001-one-file-per-card.md)).

A question should be:

- one question that a person could ask out loud, and that fits on the card in three lines;
- hard to answer with "yes" or "done";
- about something the author knows and the diff does not show.

## Change a picture

Each object is a model in `engrave/objects/`, and its unknown part is marked `gap`. How the card crops it is in `engrave/crops.mjs`: its width, and where the middle of the unknown part goes. After a change run `npm run engrave`, which writes `plates/`, and then `npm run build`. Commit the model, the plate and `dist/` together. One rule holds the deck together: what is known is engraved, and what is not known is blank white paper. Nothing else is white. The tests check this, and [ADR-0005](./docs/adr/0005-engrave-from-models.md) has the reasons.

## If the files differ only on your machine

`dist/` is built on Linux x64. Another platform may round a pixel differently. Push the source change and take the files from a Linux build.

## Release

1. Set the version in `deck.json` and `package.json`, and describe it in `CHANGELOG.md`.
2. Run `npm run build` and `npm run verify`, then merge.
3. Tag the merge commit `vX.Y.Z`. Never move a tag: pull request comments link to pictures at a tag.

## Licence of contributions

By contributing you agree that your change is published under the same licences as the part you changed. See [LICENSE.md](./LICENSE.md).
