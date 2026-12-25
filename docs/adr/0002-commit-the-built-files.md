# ADR-0002: Commit the built files and check them byte for byte

**Status:** Accepted

## Context

People should be able to download a picture or a PDF without installing anything, and pull request comments need a stable address for each picture. A release upload would do for the PDFs but not for the pictures.

## Decision

- `dist/` is committed. CI builds again and fails if one byte differs.
- Text becomes outlines, so the result does not depend on installed fonts.
- PNG files come from one pinned renderer, [resvg](https://github.com/linebender/resvg).
- PDF files are written by a small module in this repository, without dates. They are compressed, and since Node versions may compress differently, the check compares what is inside them.
- SVG and PDF are written from the same list of shapes, so screen and print cannot differ.

## Alternatives

- **Print from a browser.** Easier to write, but the bytes change with every browser version.
- **Compare pictures with a tolerance.** Accepts small differences, and with them small mistakes.

## Consequences

- Reviewers see picture changes in the pull request.
- The PDFs are several megabytes each, because every engraved line is a real shape, and the repository grows with each redesign.
- The reference platform is Linux x64.
