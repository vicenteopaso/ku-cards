# Changelog

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/). For the cards that means: a new card or a new file is a minor version, better wording is a patch, and removing something or changing the shape of `cards.json` is a major version.

## [Unreleased]

### Changed

- A new look: large, cropped objects below the question, one modern typeface, flat grounds in burgundy, petrol, midnight blue and graphite, and a back to match. Every object is engraved again at its new size.
- A card no longer prints when to ask it, nor its short title. Both stay in `cards.json` and in the alt text.

### Fixed

- The home printing sheets have nine backs on the last sheet, so its card is not blank behind.

### Added

- A small server for the site and its list, and a setup that runs it behind a Cloudflare Tunnel without opening a port, in `server/` and `deploy/`.
- A large picture of each front and of the back, with bleed, for online card printers: `dist/print/png/`.
- The site, in English and Spanish, in `site/`, with a list for people who would like a printed deck.
- Governance after web-app-sdd-template, in a small form: constitution, `sdd.yaml`, specs, checks and instructions for agents.

## [0.1.0]

### Added

- Fifty-two cards in four suits, KU-01 to KU-52, and a back.
- `cards.json`, SVG, PNG, home printing sheets for A4 and US Letter, a print shop file at 63 x 88 mm with 3 mm bleed, and a mask for a spot finish.
