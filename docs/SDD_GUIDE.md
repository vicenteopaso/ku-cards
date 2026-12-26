# How a change starts

The words come before the work. A spec says what must be true, a decision record says why, and the tests prove it. The way of working comes from [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template).

## Three sizes of change

If you are not sure, take the larger one.

| Size | Examples | What it needs |
| --- | --- | --- |
| **Small** | A typo, sharper wording with the same purpose, a patch of a dependency | A pull request |
| **Normal** | A different question, a new picture, a new file in `dist/` | A new or changed spec, and a test for each requirement |
| **Large** | The look of the deck, a format, a tool, the licence | The same, with a [plan](./specs/_template/plan.md) and a decision record. **The owner approves them before the work starts** |

## The steps

1. **Specify.** Copy [`_template/`](./specs/_template/spec.md). Start with the problem. Each requirement has a number and can fail a test.
2. **Clarify.** Mark what you do not know as `[NEEDS CLARIFICATION: …]`. Nothing is built while one is open.
3. **Plan,** if the change is large. The owner reads it, and only then does the work start.
4. **Build,** in small commits, with the tests.
5. **Check.** `npm run verify`. Look at each changed picture 300 px wide.
6. **Close.** In the pull request, set the spec to `implemented`, and update the [index](./specs/README.md), the documents and the changelog.

A spec that turns out to be wrong is corrected first, and then the code.

## Decision records

Write one when somebody could otherwise undo a choice by accident. Copy the [template](./adr/0000-adr-template.md), take the next free number and add a line to the [index](./adr/README.md).

| Status | Means |
| --- | --- |
| Proposed | Written, not decided. It must not be on `main` |
| Accepted | The owner approved it, by merging it or in words |
| Superseded | A later record replaced it, and it says which |

An accepted record is not rewritten. A new one replaces it. Only its status changes, and a line that says where to read on.

## How it stays true

- A test fails when a requirement names no test, or a test that does not exist.
- `scripts/check-sdd-refs.mjs` fails when an invariant has no check in `sdd.yaml`, or a document names a rule that does not exist.
- Pull requests with the label `architecture-change` or `constitution-amendment` must link a decision record.

## What to avoid

- A spec written after the work, and called a plan. If it happens, say so in the spec, as the first ones here do.
- Requirements that no test could fail, such as "looks good".
- Calling a change small to avoid a spec.
