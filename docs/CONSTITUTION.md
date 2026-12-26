# Constitution

The rules of this repository that do not change without the process at the end. Everything else can.

> The invariants and their numbers come from [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template). [ADR-0007](./adr/0007-adopt-the-sdd-template.md) records which invariants were kept, retired and added here, because this is a deck of cards and not a website, and [ADR-0009](./adr/0009-adopt-the-rest-of-the-template.md) everything else that was taken over.

## What wins

When two documents disagree, the one higher in this list is right:

1. `docs/CONSTITUTION.md`
2. `sdd.yaml`
3. ADRs (`docs/adr/`)
4. Specs (`docs/specs/`)
5. Other documents
6. Code, tests and built files

**MUST**, **MUST NOT** and **NEVER** are requirements. A number is never used again for something else. `sdd.yaml` says how each invariant is checked.

## Invariants

### Governance

CONSTITUTION-01: All changes, by people or by AI, MUST comply with this Constitution.
CONSTITUTION-02: A change to what the cards ask, how they look or which files are published MUST be described in a spec or an ADR, before it lands or in the same pull request.
CONSTITUTION-03: `sdd.yaml` MUST stay machine-readable, valid against its schema, and true.
CONSTITUTION-16: Documents MUST be updated in the same pull request as the thing they describe.
CONSTITUTION-17: Changes made by AI MUST be reviewed by a person. Changes to a question, to the licence or to the look MUST have the owner's approval.
CONSTITUTION-18: `main` MUST always be ready to publish. Changes land through reviewed pull requests from short-lived branches.

### Structure

CONSTITUTION-04: The parts declared in `sdd.yaml` MUST stay apart: the engraver writes `plates/`, and the build reads them and MUST NOT import the engraver.
CONSTITUTION-05: [RETIRED] UI code MUST NOT perform infrastructure concerns. _(Retired by ADR-0007: there is no user interface.)_
CONSTITUTION-06: [RETIRED] Domain logic MUST be framework-agnostic. _(Retired by ADR-0007: there is no framework.)_
CONSTITUTION-07: A new build tool, renderer or format MUST NOT be introduced without an ADR and an update of `sdd.yaml`.

### Security

CONSTITUTION-08: Security controls MUST NOT be weakened to unblock a change. This includes the read-only permission of the workflows and actions pinned by commit.
CONSTITUTION-09: Secrets MUST NEVER be committed. An exposed secret MUST be replaced at once.
CONSTITUTION-10: A card file MUST be checked when it is read. A wrong one stops the build with the file and the reason.
CONSTITUTION-11: Errors MUST NOT fail silently.

### Quality

CONSTITUTION-12: Accessibility MUST NOT regress. Every picture has a text that says the same, and text on a card has a contrast of at least 7:1.
CONSTITUTION-13: A new rule for the cards MUST come with a test, and a fixed mistake with a test that would have caught it. Tests MUST NOT be skipped or weakened to make a change pass.
CONSTITUTION-14: Required checks MUST NOT be bypassed or turned off.
CONSTITUTION-15: [RETIRED] SEO-critical behaviour and performance budgets MUST NOT regress. _(Retired by ADR-0007: there is no website.)_

### The deck

CONSTITUTION-19: The number of a card MUST keep its purpose forever. A retired number is never given to another question.
CONSTITUTION-20: `dist/` MUST be exactly what the sources produce, byte for byte. It is NEVER edited by hand.
CONSTITUTION-21: On a card, white MUST mean unknown, and nothing else is white.
CONSTITUTION-22: The cards MUST be described as free to use, not to sell. The licence text stays unchanged, and `cards.json` names the licence and the additional permission.
CONSTITUTION-23: A released tag MUST NOT move, and the paths `dist/cards.json`, `dist/png/KU-NN.png` and `dist/svg/KU-NN.svg` MUST stay. Comments in other repositories link to them.
CONSTITUTION-24: Nothing here MUST claim that a card, or a check that uses it, can tell whether an answer is true.

## Changing it

1. Open a pull request with the label `constitution-amendment` that changes only this file and the matching lines in `sdd.yaml`.
2. Add an ADR with the problem, the alternatives and the consequences.
3. The owner approves it.

Add a new invariant and retire the old one, rather than changing what a number means.
