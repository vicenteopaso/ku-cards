# Security

How the repository and its files are kept safe. To report a problem, see [`SECURITY.md`](../SECURITY.md).

## What is worth protecting

**The files that others link to.** A picture at a tag appears in the pull requests of other people, and a script in an SVG could run in their browser.

## What can go wrong

| Where | What | What stops it |
| --- | --- | --- |
| A card file | Something that ends up in an SVG as code | Text becomes outlines or is escaped |
| The build | A package that was taken over | Two packages, exact versions, a lockfile. What they make is compared byte for byte |
| CI | A workflow that is misused | Permission to read only, actions pinned by commit, and texts from a pull request are never part of a command |
| A release | A tag that moves | A rule on GitHub refuses it |

Read this table again when a permission changes or a new kind of file is published.

## Rules

- A control is never weakened to make something work (CONSTITUTION-08).
- An agent that changes `.github/` says so at the top of the pull request.

## Secrets

The repository needs none. The scan runs in CI and before a commit, if you turn on the hook with `git config core.hooksPath .husky`. GitHub also refuses a push with a known kind of key.

If one gets out: replace it **first**, find out what it could do and since when, and then remove it from the files. Removing it from the history does not make it secret again.

## Dependencies

- Dependabot proposes new versions of packages and actions, and GitHub warns about known faults.
- A known fault that cannot be fixed yet is written down here, with the reason and a date to look again. There is none.
