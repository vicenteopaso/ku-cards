# AGENTS.md: ku-cards

Entry point for AI coding agents. People: see [README.md](./README.md) and [CONTRIBUTING.md](./CONTRIBUTING.md).

This repository holds KU Cards: 52 questions as text, pictures and print files. Everything in `dist/` is built from `cards/`, `deck.json`, `plates/` and `fonts/`. The check that asks the questions and the website live in [their own repositories](./docs/adr/0010-three-repositories.md).

## What wins

**[Constitution](./docs/CONSTITUTION.md) → [`sdd.yaml`](./sdd.yaml) → [ADRs](./docs/adr/README.md) → [specs](./docs/specs/README.md) → other documents → code.** If a request conflicts with the Constitution, say so and stop.

Read those that concern your change first. [`docs/README.md`](./docs/README.md) says which document answers what, and the [SDD guide](./docs/SDD_GUIDE.md) how a change starts.

## Commands

```bash
npm ci
npm run build    # writes dist/ and the table in README.md
npm run verify   # lint, tests, dist/ against a fresh build, documents; takes about a minute
npm run engrave  # only after a model changed; takes minutes
```

## Rules

- A number keeps its question forever. Never give it to another one.
- Never edit `dist/` or `plates/` by hand. Commit the source and what is built from it together.
- White on a card means unknown. Nothing else is white.
- The cards are free to use, not to sell. Never call them open source, and never touch `LICENSES/`, `LICENSE.md`, `ADDITIONAL-PERMISSION.md` or `CREDITS.md` without the owner.
- Look at the picture at 300 px wide before you call a visual change done.
- Never skip or weaken a test, never commit secrets, never push to `main`, never move a tag.
- Keep a change to what was asked. Say what you did not check.

## Ask first

The wording of a question · a picture, colour, font or the layout · a new file, format or dependency · CI, permissions or `sdd.yaml`.

## Handoff

**Done** · **Checked** (commands and results) · **Open** · **Needs from you**
