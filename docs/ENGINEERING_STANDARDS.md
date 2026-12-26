# Engineering standards

What is good enough here. The Constitution has what never changes, and this page has the rest.

## Code

- Plain JavaScript modules and Node. No framework, no TypeScript, no bundler.
- One file does one job, and its first line says which.
- Comments say why. The code says what.
- No dead code, no code in comments, nothing exported that nobody uses.
- `npm run lint` finds nothing. A rule is turned off only for one line, with the reason beside it.
- A function that decides something does not also read a file, the clock or the settings. Pass them in.

## The build

- The same sources give the same bytes: no date, no random number, no installed font ([ADR-0002](./adr/0002-commit-the-built-files.md)).
- Nothing in the code names a card by its number. What makes a card special is in its file.

## Dependencies

- The build has two. An update can change every picture, so build again and look.
- The rest are tools for the checks and never touch `dist/`.
- Versions are exact, and `npm ci` installs what the lockfile says. Actions are pinned by commit.
- For a new one, the pull request says what it saves, who maintains it and which licence it has.

## Git

- Short branches from `main`, and a pull request for everything.
- Titles look like `fix: shorten the question on KU-22`: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`, `perf` or `ci`.
- One change to a pull request.
- Work by an agent carries its `Co-Authored-By` line.

## Words

Plain and short. Say what is not known. The cards are "free to use, not to sell", and never "open source". No page may say that a card, or the check, can tell whether an answer is true.
