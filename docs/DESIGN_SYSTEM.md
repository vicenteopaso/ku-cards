# Design system

One idea holds the deck together: **what is known is engraved, and what is not known is white paper.** If a change makes that harder to see, it is wrong.

## The cards

| Rule | Where it is kept |
| --- | --- |
| White means unknown, and nothing else is white | [ADR-0004](./adr/0004-white-means-unknown.md), and a test on every card |
| The question on top, the object large below it and cropped by the edges | [ADR-0008](./adr/0008-close-up-cards.md) |
| One typeface, Host Grotesk, in two weights | `TYPE` in `src/theme.mjs` |
| One dark ground and one pale line for each suit | `INKS` in `src/theme.mjs` |
| At most three lines for a question, inside the margins | A test |
| Text at 7:1 against its ground, or more | A test |

| Suit | Ground | Line | Asks about |
| --- | --- | --- | --- |
| Delta | `#4C1026` burgundy | `#FBC4CB` | What the diff shows |
| Ring | `#07363F` petrol | `#AEE3E4` | What the author knows |
| Speech | `#12264F` midnight blue | `#BCD1FF` | What the reviewer asks |
| Moon | `#1E212A` graphite | `#CDD3E3` | What happens after the merge |

Look at a changed card 300 px wide. That is how it appears in a pull request.

How the website looks is decided in its own repository.
