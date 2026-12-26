# ADR-0007: Adopt the SDD template, in a small form

**Status:** Superseded by [ADR-0009](./0009-adopt-the-rest-of-the-template.md)

## Context

The owner's repositories follow [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template): a constitution, a machine-readable `sdd.yaml`, specs, ADRs, and checks that hold them together. The template is made for web applications. This repository is a deck of cards with a small build, and most of the template would describe things that are not here.

## Decision

- **Kept:** the constitution with its numbers, `sdd.yaml` and its schema, specs with numbered requirements, `AGENTS.md` as the one entry point for agents, the pull request template, code owners, and the scripts that check references, links, versions, secrets and pull requests. The scripts are unchanged copies.
- **Retired:** the invariants on user interface, framework and SEO (05, 06, 15). Their numbers are not used again.
- **Added:** invariants 19 to 24 for the deck itself.
- **Left out:** guides on deployment, observability, API and SEO, the Lighthouse and deploy workflows, labels and release drafts, and a linter. The build is short, and comparing its output byte for byte finds more than a linter would.
- **Requirements point to tests** by name, in a table in each spec, and `test/specs.test.mjs` checks the table. The existing tests keep their names.
- ADRs 0001 to 0006 and their short format stay as they are.
- [ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate) is not used on this repository yet, because it has no release. The pull request template asks the same three questions already.

## Alternatives

- **The whole template.** The same in each repository, but a page that says "not applicable" twenty times teaches people to skip pages.
- **Nothing.** The deck has rules that are easy to break by accident, such as the meaning of a number. They deserve to be written down and checked.

## Consequences

- A change to a question starts with a spec, which is slower. Typos and sharper wording need none.
- When the template changes, somebody has to compare by hand.
