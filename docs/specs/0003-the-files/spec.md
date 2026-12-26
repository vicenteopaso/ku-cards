# SPEC-0003: The published files

| Field | Value |
| --- | --- |
| Status | implemented |
| Owner | @vicenteopaso |
| Created | 2026-12-25 |
| Related | ADR-0002 |

> Written after the first version, to put its intent on record.

## 1. Problem

People take the cards without installing anything: a picture for a page, a sheet for the printer at home, a file for a print shop. A file that differs from its source, or that moves, breaks work we cannot see.

## 2. Goals and non-goals

**Goals:** files that can be used as they are; the same bytes from the same sources; stable addresses.

**Not goals:** CMYK files, foil and box designs, a shop.

## 3. Requirements

- REQ-0003-01: Two builds MUST give the same bytes, and `dist/` MUST match the sources.
- REQ-0003-02: Every file named in `cards.json` MUST exist.
- REQ-0003-03: PNG files MUST have the promised width and the shape of a poker card.
- REQ-0003-04: SVG files MUST carry their alt text and need no installed font.
- REQ-0003-05: The print shop file MUST have fifty-two fronts and a back, at 63 x 88 mm with 3 mm bleed.
- REQ-0003-06: Home sheets MUST fit A4 and US Letter at full size, and no card may have a blank back.
- REQ-0003-07: There MUST be one picture of each front and of the back for online card printers, 1650 x 2250 pixels, with colour past the cut and no round corners.
- REQ-0003-08: The logo MUST be the flower on the back of the cards, with one white petal and nothing else white, as SVG and PNG. For a browser tab there MUST be one with fewer petals.

## 4. How each one is checked

The names are those of the tests. `test/specs.test.mjs` fails if a requirement has no row or a named test does not exist.

| Requirement | Test |
| --- | --- |
| REQ-0003-01 | two builds give the same bytes<br>the same drawing packed differently still counts as the same file, a changed one does not |
| REQ-0003-02 | every file named in cards.json exists |
| REQ-0003-03 | PNG files have the promised width and the shape of a poker card |
| REQ-0003-04 | SVG files carry their alt text and need no font |
| REQ-0003-05 | print shop file: 53 pages, 63 x 88 mm trim, 3 mm bleed on each side<br>colour reaches the full bleed on every side, front and back |
| REQ-0003-06 | home sheets: right paper size, cards at full size, inside the printable area<br>home sheets: every sheet has nine backs, also the last one, so no card has a blank back |
| REQ-0003-07 | pictures for online printers: every front and the back, at the promised size<br>pictures for online printers: solid colour in all four corners, past the cut |
| REQ-0003-08 | logo: a petal for each card, a ring for each suit, and one white petal<br>logo: the pictures have the promised size |

## 5. Cross-cutting concerns

- **Accessibility:** alt text inside each SVG and in `cards.json`.
- **Security:** no scripts in SVG files.
- **Performance:** the print files are large because every line is a real shape (ADR-0002).

## 6. Open questions

None.
