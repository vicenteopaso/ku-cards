# Specs

A spec says what has to be true before somebody builds it. This follows [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template), in a smaller form ([ADR-0007](../adr/0007-adopt-the-sdd-template.md)).

| Change | What it needs |
| --- | --- |
| **Small:** a typo, sharper wording with the same purpose, a patch of a dependency | A pull request |
| **Normal:** a different question, a new or changed picture, a new file in `dist/` | A new or changed spec first, then the work, with a test for each requirement |
| **Large:** the look of the deck, a format, a build tool, the licence | The same, plus an ADR that the owner approves before the work starts |

To start one, copy [`_template/`](./_template/spec.md) to `NNNN-short-name/`, take the next free number and add a line here.

| # | Title | Status |
| --- | --- | --- |
| 0001 | [The deck](./0001-the-deck/spec.md) | draft |
| 0002 | [The pictures](./0002-the-pictures/spec.md) | draft |
| 0003 | [The published files](./0003-the-files/spec.md) | draft |
| 0004 | [The site](./0004-the-site/spec.md) | draft |
| 0005 | [The server and its list](./0005-the-server/spec.md) | draft |

`draft`, `approved` (ready to build), `implemented`, or `superseded` by a later one. These four describe what exists already and stay `draft` until the owner has reviewed them.
