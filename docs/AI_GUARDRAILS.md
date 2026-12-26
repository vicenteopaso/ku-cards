# AI guardrails

What an agent may do here, what it must ask, and when it is done. The same holds for people who use what an agent wrote. [`AGENTS.md`](../AGENTS.md) is the short version.

## What an agent may do

`ai-governance.autonomy` in [`sdd.yaml`](../sdd.yaml) is the list that counts. In short:

- **Alone:** fix typos, tests and documents, build what an approved spec describes, and run every check.
- **Ask first:** the wording of a question, anything that changes how the cards look, a new file, format or dependency, CI, permissions and `sdd.yaml`.
- **Never:** give a number to another question, change the licence or the credits, edit `dist/` or `plates/` by hand, move a tag, push to `main`, or merge.

## How to work

1. **Read** the Constitution, `sdd.yaml`, the spec for the part you change, and the document for that part.
2. **Say what you will do:** the goal, the [size of the change](./SDD_GUIDE.md), the files, the tests, and what needs approval. For a large change, stop there until the owner answers.
3. **Stay with the request.** Another good idea is a suggestion, not a commit.
4. **Find the cause before the fix.** Reproduce the fault, say what causes it, and write a test that fails because of it. A change that only hides the fault is a workaround, and is called one. After three attempts that did not work, stop and name the assumption that is most likely wrong.
5. **Never make a check pass by weakening it:** no skipped test, no lower threshold, no rule turned off without a reason beside it.

## Done means

- [ ] Each requirement that changed has a test, and the test was run
- [ ] `npm run verify` passes
- [ ] A changed picture was looked at 300 px wide
- [ ] `dist/`, the documents, `sdd.yaml` and the changelog are up to date
- [ ] The three questions in the pull request have true answers. "I did not check" is a good one

## Handing over

```markdown
**Done:** what changed, with links
**Checked:** the commands, and what they said
**Open:** what is not done, and why
**Needs from you:** decisions, one on each line
```

## Stop and ask the owner if

- a request conflicts with the Constitution. Say which rule, and offer another way
- a secret is in a commit
- a card would need another number, or a file in `dist/` another path
- a check in CI is wrong and would have to be changed to go on

## Helpers

An agent that gives work to others makes sure that they have the permissions, gives each its own files, and checks what they did before calling it done.

## When a rule is missing

Fix the problem first. Then add a check that would have found it. If no check can, add a line to [Forbidden patterns](./FORBIDDEN_PATTERNS.md) or to the [Review checklist](./REVIEW_CHECKLIST.md). A rule that must never be broken belongs in the Constitution, which has [its own process](./CONSTITUTION.md#changing-it).
