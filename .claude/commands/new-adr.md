---
description: Write a decision record from the template
argument-hint: <what was or has to be decided>
---

Write a decision record for: $ARGUMENTS

1. Read `docs/adr/README.md` and the records that touch the same thing. If one of them is accepted and would change, the new one replaces it.
2. Copy `docs/adr/0000-adr-template.md` to `docs/adr/NNNN-short-title.md` with the next free number.
3. Write the context, the decision, at least two alternatives that were really considered, and the consequences, the bad ones too.
4. Check it against `docs/CONSTITUTION.md`. If an invariant has to change, say that this needs the process at the end of that file, in a pull request of its own.
5. Set the status to `Proposed` and add a line to the index.
6. List what follows from it: `sdd.yaml`, checks, documents. Change none of that yet.
7. Show it, and ask the owner to decide.
