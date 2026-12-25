# Contributing

Corrections, sharper wording and better pictures are welcome. Open an issue before proposing a new card: the deck is full, so a new question has to be better than one that is there.

## Set up

Node 22 or later. CI uses the version in `.nvmrc`.

```bash
npm ci
npm run build
npm run verify
```

## Change a card

1. Edit its file in `cards/`. One `key: value` per line; the fields are the ones you see there.
2. Run `npm run build` and look at the picture at 300 px wide.
3. Commit the source and `dist/` together. CI builds again and fails if they differ.

Keep the purpose of a card. If the question should be about something else, it needs a new number ([ADR-0001](./docs/adr/0001-one-file-per-card.md)).

A question should be:

- one question that a person could ask out loud, and that fits on the card in four lines;
- hard to answer with "yes" or "done";
- about something the author knows and the diff does not show.

## Change a picture

Pictures are drawn in `src/art.mjs`. One rule holds the deck together: dark is known, and the white shape with the broken outline is not. Nothing else is white. The tests check this.

## If the files differ only on your machine

`dist/` is built on Linux x64. Another platform may round a pixel differently. Push the source change and take the files from a Linux build.

## Release

1. Set the version in `deck.json` and `package.json`, and describe it in `CHANGELOG.md`.
2. Run `npm run build` and `npm run verify`, then merge.
3. Tag the merge commit `vX.Y.Z`. Never move a tag: pull request comments link to pictures at a tag.

## Licence of contributions

By contributing you agree that your change is published under the same licences as the part you changed. See [LICENSE.md](./LICENSE.md).
