# ADR-0010: Three repositories: the cards, the check and the site

**Status:** Accepted

## Context

The site was first built beside the cards, so that it could not fall behind them. Then it got a server, a list with email addresses and an installation. None of that is of use to somebody who takes a card or corrects one, and the server would have had to fetch every print file.

## Decision

- **ku-cards**, this repository, holds the cards and nothing that runs.
- **[ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate)** holds the check that asks them.
- **ku-cards-site** holds the website, its server and its list.

The other two copy `dist/cards.json` at a version that they name, and each checks its copy. Nothing here knows about them.

## Alternatives

- **Everything here.** One change could reach all three, and each would carry the weight and the rules of the others.
- **The site here and only the check apart,** which is how it began. See above.

## Consequences

- A changed question reaches the check and the site only when somebody takes it over there. [Releases](../RELEASE_PROCESS.md) has the step.
- The paths in `dist/` and the shape of `cards.json` are a promise to the other two (CONSTITUTION-23).
- `dist/cards.json`, `src/card.mjs`, `src/deck.mjs` and `src/svg.mjs` are used by the site to draw the Spanish cards. If one of them changes its shape, the site finds out when it takes over the new version.
