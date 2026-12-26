# ADR-0009: Adopt the rest of the template, where it fits

**Status:** Accepted

## Context

[ADR-0007](./0007-adopt-the-sdd-template.md) took over [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template) in a small form. It left out a linter, most documents and everything about how a change is thought through before it is made. Agents do most of the work here, and those are the parts that guide them. The owner asked for the decision records and all the governance documents that fit, are relevant and make sense.

This record replaces ADR-0007. What that one kept, retired and added in the Constitution still holds: there is no user interface, no framework and no website in this repository ([ADR-0010](./0010-three-repositories.md)).

## Decision

- **Decision records.** Every choice that somebody could undo by accident has one, written from a [template](./0000-adr-template.md). The owner accepts it by merging it. An accepted one is replaced and not rewritten.
- **Specs before work,** with three sizes of change and a plan for the large ones, as the [SDD guide](../SDD_GUIDE.md) says. The specs 0001 to 0003 were written after the work and become `implemented` with this change.
- **Guardrails that a machine checks.** A linter that also keeps the parts apart, thresholds for test coverage, and a check that changed code comes with a changed test. The words around them are in [AI guardrails](../AI_GUARDRAILS.md).
- **The documents** of the template about architecture, standards, forbidden patterns, reviews, design, accessibility, testing, security and releases. Each is written for this repository and says only what is true here.
- **The commands** `/new-spec`, `/new-adr` and `/review-pr`, a form for faults, and a page about support.

Left out, with the reason:

| Left out | Because |
| --- | --- |
| `API_PATTERNS`, `CONFIGURATION`, `DEPLOYMENT`, `OBSERVABILITY`, `SEO_GUIDE`, `ERROR_HANDLING` and pages for components | They are about something that runs. Here nothing does: a build writes files, and stops with the file and the reason if one is wrong |
| `AI_AGENT_GUIDE` | `AGENTS.md` and the guardrails say all of it |
| Tests in a browser, Lighthouse | There is no page. The site has its own, in its own repository |
| Workflows for CodeQL and for auditing packages | GitHub does both from the settings of the repository |
| Release drafts and synced labels | They need actions from other owners, which the settings refuse, and the changelog is written by hand |

## Alternatives

- **Stay with the small form.** Reviews and agents then have rules without reasons.
- **Copy every file.** Pages that say "not applicable" teach people to skip pages.

## Consequences

- Three more packages for development, for the linter.
- A change to code without a change to a test fails, also when it changes nothing that anybody sees. The script says how to explain that.
- When the template changes, somebody has to compare by hand.
