# SPEC-0001: The deck

| Field | Value |
| --- | --- |
| Status | draft: built and tested, waiting for the owner's review |
| Owner | @vicenteopaso |
| Created | 2026-12-25 |
| Related | ADR-0001, ADR-0003, ADR-0006 |

> Written after the first version, to put its intent on record.

## 1. Problem

Someone who opens a pull request knows things about it that the diff does not show, and rarely says them unasked. The deck asks. People and tools refer to a card by its number for years, so a number has to keep its meaning.

## 2. Goals and non-goals

**Goals:** fifty-two questions worth asking; one source for each; a file that other tools can read.

**Not goals:** how to detect that a card applies, which is the work of [ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate).

## 3. Requirements

- REQ-0001-01: The deck MUST have fifty-two cards: four suits of thirteen, ace to king.
- REQ-0001-02: A number MUST keep its purpose forever.
- REQ-0001-03: Each card MUST ask one question, and no two cards the same.
- REQ-0001-04: Only three cards MUST be marked for every change, and each trigger MUST belong to one card.
- REQ-0001-05: `cards.json` MUST name the version, the licence and the additional permission.
- REQ-0001-06: A broken card file MUST stop the build with the reason.
- REQ-0001-07: The table in the README MUST come from the cards.
- REQ-0001-08: No page MUST call the cards open source.

## 4. How each one is checked

The names are those of the tests. `test/specs.test.mjs` fails if a requirement has no row or a named test does not exist.

| Requirement | Test |
| --- | --- |
| REQ-0001-01 | a full deck: four suits of thirteen, ace to king |
| REQ-0001-02 | a number, once given, keeps its meaning forever |
| REQ-0001-03 | every question is one question<br>no two cards ask the same thing |
| REQ-0001-04 | only three cards are asked every time, and each trigger has one card |
| REQ-0001-05 | versions agree, and the licence travels with cards.json |
| REQ-0001-06 | a broken card file is refused with the reason |
| REQ-0001-07 | the table in the README is up to date |
| REQ-0001-08 | no page calls the cards open source |

## 5. Cross-cutting concerns

- **Accessibility:** plain words, one question a person could ask out loud.
- **Privacy, security:** N/A: text files.
- **Localization:** English only.

## 6. Open questions

None.
