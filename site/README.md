# The site

Plain files, in English and Spanish. To look at it, run `python3 -m http.server --directory site` from the root of the repository and open http://localhost:8000.

- `index.html` and `index.es.html` hold the whole page, with the text of the cards.
- `cards/` has the pictures in English, the back, and `es/` in Spanish. `masks/` has the unknown part of each card.
- `list.js` is the list of people who would like a printed deck. [The server](../deploy/README.md) takes the entries. On a plain host of files the form says that nothing was saved.
- The prompt that installs the check is a copy of [`templates/install-prompt.md`](https://github.com/vicenteopaso/ku-cards-gate/blob/main/templates/install-prompt.md) in ku-cards-gate. Change it there first, then in both pages. No test compares the two repositories.
- The other pages are the legal notice, the privacy policy, the cookie policy and the accessibility statement.

What it has to do is in [SPEC-0004](../docs/specs/0004-the-site/spec.md), and why it is here in [ADR-0009](../docs/adr/0009-keep-the-site-here.md).
