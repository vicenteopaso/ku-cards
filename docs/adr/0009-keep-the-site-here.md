# ADR-0009: Keep the site in this repository, as plain files

**Status:** Proposed

## Context

The site shows the deck, its masks and its text in two languages. It was made as a private page, outside any repository. When its working copy was lost, changes that had not been published were lost with it.

## Decision

- The site lives in `site/`, as HTML, CSS, a few small scripts and pictures. There is no build step and no new dependency.
- The pictures are WebP files, 680 px wide, made from the same shapes as `dist/`. They are committed, because nothing in the build can write WebP.
- `test/site.test.mjs` compares the English text, the masks and the list of files with the deck, so a changed card makes a stale site fail.
- `dist/` stays what it was. The site is not part of the published files, and it is not deployed from here ([ADR-0010](./0010-a-small-server-behind-a-tunnel.md) changes that).

## Alternatives

- **A repository of its own.** The site would fall behind the deck without anybody noticing.
- **A generator.** It would keep the two languages in step, at the price of a tool to maintain for ten pages.

## Consequences

- Changing a question means changing `site/index.html` and its picture too. The test checks the text, not the picture.
- The Spanish text of the cards exists only in the site.
- Invariants 05, 06 and 15 were retired because there was no website. If the site goes public from here, the owner should look at that again.
