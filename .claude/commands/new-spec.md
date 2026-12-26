---
description: Start a spec from the template
argument-hint: <what should change>
---

Start a spec for: $ARGUMENTS

Follow `docs/SDD_GUIDE.md`.

1. Read `docs/CONSTITUTION.md`, `sdd.yaml` and `docs/specs/README.md`.
2. Say how large the change is. If it is small, say so and stop: it needs no spec. If an existing spec covers it, change that one instead of starting a new one.
3. Copy `docs/specs/_template/spec.md` to `docs/specs/NNNN-short-name/spec.md` with the next free number.
4. Write the problem, the goals and what is not a goal, the requirements, and the cross-cutting concerns. Say what must be true, not how it is built.
5. Mark what you do not know as `[NEEDS CLARIFICATION: …]`. Do not guess.
6. Add a line to the index with the status `draft`.
7. Stop, and show the open questions. Build nothing until they are answered. A large change then gets a `plan.md`, and the owner's approval.
