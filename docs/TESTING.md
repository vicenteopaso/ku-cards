# Testing

There is no server and no page here, so the pyramid has two levels: rules checked one by one, and the finished files opened and measured. Tests in a browser and of a container are in the repository of the site.

Every requirement in a spec names the tests that prove it, and `test/specs.test.mjs` fails when one does not.

## What there is

| Command | Runs | Takes about |
| --- | --- | --- |
| `npm run lint` | ESLint on all scripts | 5 s |
| `npm test` | The deck, the look, the built files and the specs | 30 s |
| `npm run coverage` | The same, and fails below the thresholds | 30 s |
| `npm run check` | Builds again and compares with `dist/`, byte for byte | 20 s |
| `npm run test:governance` | The scripts in `scripts/` | 1 s |
| `npm run verify` | All of these, and the documents and secrets | a minute |

## Rules

1. Test what a person or a program sees, not how it is done.
2. Name the test in plain words, and put that name in the table of the spec.
3. A fixed fault gets a test that failed before the fix.
4. No network, no date and no random number.
5. Break the thing once, to see that the test notices ([FP-21](./FORBIDDEN_PATTERNS.md)).

## Coverage

At least 90% of lines and functions and 85% of branches of `src/`, measured by Node itself. The numbers are in `package.json` and `sdd.yaml`. They say what ran, not what was proven, so do not write a test only to raise them.

`engrave/` has no tests of its own: its result is in `plates/`, and the tests look at that.

## In CI

| Job | Runs |
| --- | --- |
| `verify` | Lint, tests with coverage, `dist/` |
| `test-coverage-check` | A change to `src/` or the engraver comes with a change to a test |
| `sdd-check` | `sdd.yaml`, references, links, versions, and the governance scripts |
| `audit-secrets` | Secrets in any file |
| `pr-template-check` | Title and sections of the pull request |

## What no test here can show

- How a card looks. The tests measure, a person judges.
- How a print shop prints the files. Nobody has ordered a deck yet.
- Whether a question is a good one.
