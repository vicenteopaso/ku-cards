# Specs

A spec says what has to be true before somebody builds it. This follows [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template) ([ADR-0009](../adr/0009-adopt-the-rest-of-the-template.md)).

How large a change is, and what it needs, is in the [SDD guide](../SDD_GUIDE.md).

To start one, copy [`_template/`](./_template/spec.md) to `NNNN-short-name/`, take the next free number and add a line here. A large change also gets a [`plan.md`](./_template/plan.md).

| # | Title | Status |
| --- | --- | --- |
| 0001 | [The deck](./0001-the-deck/spec.md) | implemented |
| 0002 | [The pictures](./0002-the-pictures/spec.md) | implemented |
| 0003 | [The published files](./0003-the-files/spec.md) | implemented |

`draft`, `approved` (ready to build), `implemented`, or `superseded` by a later one. These three were written after the work they describe, to put its intent on record.
