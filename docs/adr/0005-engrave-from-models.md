# ADR-0005: Engrave the pictures from models

**Status:** Accepted, changed in part by [ADR-0008](./0008-close-up-cards.md)

## Context

The first pictures were flat shapes. They were clear, but they looked like icons, and people keep a deck because it is beautiful. Line engraving suits the subject: it is how banknotes are made hard to fake, and it leaves an obvious place for what is missing, because blank paper is the one thing an engraver does not cut.

Drawing fifty-two engravings by hand would make every later change slow, and image generators give neither vectors nor the same result twice.

## Decision

- Each object is a small model in `engrave/models.mjs`, built from distance functions. (The files are in `engrave/objects/`, by suit.)
- `engrave/plate.mjs` lights the model and cuts lines that follow its form. Tone comes only from the width of a line.
- The engraver reads the length of the question, so each object fills exactly the space its card has left.
- The result is kept in `plates/` and committed. Engraving takes minutes, and the build only reads the plates.

## Alternatives

- **Commission an illustrator.** The best result for one edition, but new cards and corrections would wait for that person.
- **Engrave on every build.** No generated file to commit, but the build would take minutes instead of seconds.

## Consequences

- No dependency is needed to engrave. A new object is about twenty lines of code.
- CI checks that `dist/` matches `plates/`. It does not engrave again, so whoever changes a model must run `npm run engrave` and commit the plates.
- The PDFs are larger than before, because every line is a real shape.
