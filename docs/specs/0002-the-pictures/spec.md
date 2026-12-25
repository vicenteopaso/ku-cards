# SPEC-0002: The pictures

| Field | Value |
| --- | --- |
| Status | draft: built and tested, waiting for the owner's review |
| Owner | @vicenteopaso |
| Created | 2026-12-25 |
| Related | ADR-0004, ADR-0005, ADR-0008 |

> Written after the first version, to put its intent on record.

## 1. Problem

A card has to be understood at a glance in a comment 300 pixels wide, and in the hand. The picture has to carry the idea: this part is known, that part is not.

## 2. Goals and non-goals

**Goals:** one engraved object per card, large and cropped by the edges, with one part left blank; readable at 300 pixels; the same without the picture.

**Not goals:** animation, several styles, pictures by a generative model.

## 3. Requirements

- REQ-0002-01: White MUST mean unknown, and nothing else on a card is white.
- REQ-0002-02: The unknown part MUST be large enough to be seen first.
- REQ-0002-03: Text MUST have a contrast of at least 7:1.
- REQ-0002-04: The question MUST fit in three lines, and nothing on a card may collide.
- REQ-0002-05: Suits MUST differ in shape and not only in colour.
- REQ-0002-06: Each card MUST have alt text that says what it asks, when, and what the picture shows.
- REQ-0002-07: Each card MUST have its own plate, and each plate a card.
- REQ-0002-08: The object MUST be cropped by the card, and its unknown part MUST stay recognisable.

## 4. How each one is checked

The names are those of the tests. `test/specs.test.mjs` fails if a requirement has no row or a named test does not exist.

| Requirement | Test |
| --- | --- |
| REQ-0002-01 | white means unknown: every card and the back have a blank part, and nothing else is white |
| REQ-0002-02 | the unknown part is large enough to be the first thing seen |
| REQ-0002-03 | text is at least 7:1 against its card (WCAG AAA) |
| REQ-0002-04 | every question fits in three lines, inside the margins<br>every object keeps clear of the question |
| REQ-0002-05 | the suits differ in the shape of their mark, not only in colour |
| REQ-0002-06 | alt text says what the card asks, when, and what the picture shows |
| REQ-0002-07 | every card has its own plate, and every plate has a card |
| REQ-0002-08 | every object fills its card and keeps its unknown part in view |

## 5. Cross-cutting concerns

- **Accessibility:** the requirements above. The minimum is WCAG 2.1 AA; contrast on the cards is stricter.
- **Privacy, security:** N/A: static files without scripts.
- **Localization:** English only, see SPEC-0001.

## 6. Open questions

None.
