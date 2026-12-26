---
description: Review a pull request or branch against the rules of this repository
argument-hint: [number or branch; without it, the current branch against main]
---

Review: $ARGUMENTS

1. Read the difference, the description, and the spec and decision record that it names.
2. Go through `docs/REVIEW_CHECKLIST.md`. Name the rule for each finding, `CONSTITUTION-NN` or `FP-NN`.
3. Do not take claims on trust. Run `npm run verify`, and report what they said.
4. Look at each changed picture at 300 px wide.
5. Report what must change before the merge, what could be better, and what you did not check. Say so if you found nothing.

Do not change files, comment on GitHub, approve or merge unless you are asked to.
