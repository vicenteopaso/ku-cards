# SPEC-0004: The site

| Field | Value |
| --- | --- |
| Status | draft: built and tested, waiting for the owner's review |
| Owner | @vicenteopaso |
| Created | 2026-12-25 |
| Related | ADR-0009 |

> Written after the first version, to put its intent on record.

## 1. Problem

People should be able to see the deck, learn how to use it and find the files without reading a repository. The site did this, but it existed only as a private page, so nobody could review it or bring it back.

## 2. Goals and non-goals

**Goals:** a site of plain files in English and Spanish that says the same as the cards; a way to find out whether people would like a printed deck.

**Not goals:** selling anything, accounts, analytics, a public host. Nothing here publishes the site.

## 3. Requirements

- REQ-0004-01: The English page MUST show each card with the question and the alt text of the deck.
- REQ-0004-02: Every page MUST exist in English and in Spanish, with the same cards under the same numbers.
- REQ-0004-03: Every file that a page names MUST exist, and no page may load anything from another host.
- REQ-0004-04: The mask of a card MUST show the unknown part of that card and nothing else.
- REQ-0004-05: The middle card of the hand at the top MUST lie face down, and turn over by itself after it is opened.
- REQ-0004-06: The list for a printed deck MUST say, in both languages, that it is not an order and not a promise. It MUST ask for consent with a box that nobody has ticked, and the privacy policy MUST name the last day on which the list is deleted.
- REQ-0004-07: With reduced motion, the hand MUST stay still under the pointer.
- REQ-0004-08: The four cards of the hand that lie face up MUST be one of each colour.
- REQ-0004-09: The buttons under a card MUST stay in the same place on the screen from card to card, however long its words are.
- REQ-0004-10: The page MUST say that the ledger keeps the answers in the repository, who can read them, and that older entries cannot be changed. Its sample MUST be marked as invented.
- REQ-0004-11: Every link MUST have the same underline, which draws itself, and buttons MUST change colour softly. Links inside a text MUST be underlined at rest, and nothing moves with reduced motion.
- REQ-0004-12: A button MUST copy the prompt that installs the check, the same in both languages, and the visitor MUST be able to read it first.
- REQ-0004-13: The site MUST say where to report what does not work and how to contribute to the check.
- REQ-0004-14: The setup MUST have three choices, GitHub, GitLab and any other pipeline, that work with a keyboard, and all of them MUST be on the page without the script.

## 4. How each one is checked

The names are those of the tests. `test/specs.test.mjs` fails if a requirement has no row or a named test does not exist.

| Requirement | Test |
| --- | --- |
| REQ-0004-01 | site: the English page says what the cards say |
| REQ-0004-02 | site: every page exists in both languages, with the same cards |
| REQ-0004-03 | site: every file that a page names is there, and nothing comes from another host |
| REQ-0004-04 | site: each mask is the unknown part of its card |
| REQ-0004-05 | site: the middle card of the hand is face down and turns by itself |
| REQ-0004-06 | site: the list for a printed deck is not an order, asks for consent and has an end |
| REQ-0004-07 | site: the hand stays still when motion is reduced |
| REQ-0004-08 | site: the hand shows one card of each colour |
| REQ-0004-09 | site: the buttons under a card do not move with its words |
| REQ-0004-10 | site: the ledger is explained, and its sample is said to be invented |
| REQ-0004-11 | site: every link has the same underline, and buttons change softly |
| REQ-0004-12 | site: the install prompt is whole, the same in both languages, and can be read |
| REQ-0004-13 | site: it says where to report a problem and how to contribute |
| REQ-0004-14 | site: the setup has three choices, the same in both languages |

These tests read the files. How the site looks and behaves in a browser is checked by hand.

## 5. Cross-cutting concerns

- **Accessibility:** WCAG 2.2 AA is the aim. `site/accessibility.html` says what was tested.
- **Security:** no script, font or picture from another company.
- **Privacy:** the list keeps an email, the language, and the time and version of the consent.

## 6. Open questions

- Where the public site will live. The privacy policy leaves a place for the name of the host.
- What will take the entries of the list there. Until something does, the form says that nothing was saved.
- `LICENSE.md` does not name `site/`. The owner has to decide.
