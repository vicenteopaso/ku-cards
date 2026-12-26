<img src="dist/logo/icon.svg" width="96" height="96" alt="">

# KU Cards

**Fifty-two questions that get an AI coding agent, or anyone else, to say what they did not check.**

![All fifty-two KU Cards in four rows of thirteen: burgundy for what the diff shows, petrol for what the author knows, midnight blue for what the reviewer asks, and graphite for what happens after the merge. On each card a question stands above a large engraved object, cropped by the edges, with one part left as blank white paper.](./dist/overview.png)

KU Cards is short for **Known Unknowns Cards**, and it is meant to sound like "cue cards". A cue card prompts a speaker on what to say. These prompt a coding agent, or anyone else who opens a pull request, on what to admit.

A confident guess that nobody flagged is harder to catch than a bug, because it looks finished. A good question gets it said out loud while someone can still do something about it.

## Use them

- **In pull requests.** [ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate) is a GitHub Action that asks the right cards for each diff and shows the answers to the reviewer.
- **On paper.** Print them for reviews, retros or pairing.
- **Anywhere else.** Take the pictures, or read [`cards.json`](./dist/cards.json) from your own tools.

They are free to use, not to sell. See [the licence](#licence).

## Four suits

A full deck: four suits of thirteen, ace to king.

| Suit | Asks about | When |
| --- | --- | --- |
| **Delta** | What the diff shows | If the change contains the thing the card is about |
| **Ring** | What the author knows | Three of them every time, the rest when they apply |
| **Speech** | What the reviewer asks | One is suggested for each pull request |
| **Moon** | What happens after the merge | Before it ships |

Nobody answers fifty-two questions. On most pull requests it is the three "every time" cards and one or two more.

It is also a real deck of cards. When the review is done, deal.

## Three words

| Word | Meaning |
| --- | --- |
| **Card** | A question. |
| **Answer** | What the agent or author writes in the pull request description. |
| **Gate** | The CI check that reads the answers next to the diff. |

## The cards

<!-- cards:start -->

| Card | Rank | Question | Asked |
| --- | --- | --- | --- |
| [KU-01](./cards/01-new-dependency.md) | Delta A | What did you add that someone else maintains? | If the diff shows it |
| [KU-02](./cards/02-data-change.md) | Delta 2 | What happens to the data that already exists? | If the diff shows it |
| [KU-03](./cards/03-new-external-service.md) | Delta 3 | What happens when the service you now call says no? | If the diff shows it |
| [KU-04](./cards/04-silenced-test.md) | Delta 4 | Which test did you silence, and what was it checking? | If the diff shows it |
| [KU-05](./cards/05-permission-change.md) | Delta 5 | Who can do something now that they could not do before? | If the diff shows it |
| [KU-06](./cards/06-new-variable-or-secret.md) | Delta 6 | What has to be set before this runs anywhere but here? | If the diff shows it |
| [KU-07](./cards/07-interface-change.md) | Delta 7 | Who already calls this, and what breaks for them? | If the diff shows it |
| [KU-08](./cards/08-pipeline-change.md) | Delta 8 | What does the pipeline no longer stop? | If the diff shows it |
| [KU-09](./cards/09-deleted-code.md) | Delta 9 | What did you delete, and how do you know nobody needs it? | If the diff shows it |
| [KU-10](./cards/10-swallowed-error.md) | Delta 10 | Which failure will nobody hear about now? | If the diff shows it |
| [KU-11](./cards/11-limit-change.md) | Delta J | What happens at ten times the load? | If the diff shows it |
| [KU-12](./cards/12-feature-flag.md) | Delta Q | Who turns this off, and when is it deleted? | If the diff shows it |
| [KU-13](./cards/13-borrowed-code.md) | Delta K | Where does this code come from, and may you use it? | If the diff shows it |
| [KU-14](./cards/14-unchecked-assumption.md) | Ring A | What did you assume and never check? | Every time |
| [KU-15](./cards/15-failing-test.md) | Ring 2 | Which test would fail if you were wrong, and did you run it? | Every time |
| [KU-16](./cards/16-unrequested-addition.md) | Ring 3 | What did you add that nobody asked for? | Every time |
| [KU-17](./cards/17-worked-around.md) | Ring 4 | What did you not understand, and work around? | When it applies |
| [KU-18](./cards/18-instruction-not-followed.md) | Ring 5 | Which instruction did you not follow, and why? | When it applies |
| [KU-19](./cards/19-with-another-day.md) | Ring 6 | What would you change with one more day? | When it applies |
| [KU-20](./cards/20-least-sure.md) | Ring 7 | Which part are you least sure of? | When it applies |
| [KU-21](./cards/21-did-not-work.md) | Ring 8 | What did you try that did not work? | When it applies |
| [KU-22](./cards/22-breaking-input.md) | Ring 9 | Which input would break this? | When it applies |
| [KU-23](./cards/23-looked-up-or-remembered.md) | Ring 10 | What did you look up, and what did you only remember? | When it applies |
| [KU-24](./cards/24-what-it-costs.md) | Ring J | What does this make slower, larger or harder? | When it applies |
| [KU-25](./cards/25-invented-name.md) | Ring Q | Which name did you invent, and who else will understand it? | When it applies |
| [KU-26](./cards/26-half-finished.md) | Ring K | What is only half finished? | When it applies |
| [KU-27](./cards/27-left-out.md) | Speech A | What did you leave out, and who needs to know? | For the reviewer to ask |
| [KU-28](./cards/28-copied-pattern.md) | Speech 2 | Which pattern did you copy without knowing why it is there? | For the reviewer to ask |
| [KU-29](./cards/29-how-you-checked.md) | Speech 3 | How did you check this, and can I repeat it? | For the reviewer to ask |
| [KU-30](./cards/30-smallest-version.md) | Speech 4 | What is the smallest version of this that would still help? | For the reviewer to ask |
| [KU-31](./cards/31-why-here.md) | Speech 5 | Why does this live here, and not where the last one went? | For the reviewer to ask |
| [KU-32](./cards/32-next-person.md) | Speech 6 | What must the next person know before changing this? | For the reviewer to ask |
| [KU-33](./cards/33-if-we-do-not.md) | Speech 7 | What happens if we do not merge this? | For the reviewer to ask |
| [KU-34](./cards/34-hoped-not-asked.md) | Speech 8 | Which question were you hoping I would not ask? | For the reviewer to ask |
| [KU-35](./cards/35-empty-slow-broken.md) | Speech 9 | What does this look like when it is empty, slow or broken? | For the reviewer to ask |
| [KU-36](./cards/36-without-a-mouse.md) | Speech 10 | Can someone use this without a mouse, or without seeing it? | For the reviewer to ask |
| [KU-37](./cards/37-its-own-pull-request.md) | Speech J | Which part of this could be its own pull request? | For the reviewer to ask |
| [KU-38](./cards/38-not-covered.md) | Speech Q | What do the tests not cover? | For the reviewer to ask |
| [KU-39](./cards/39-want-it-undone.md) | Speech K | What would make you want to undo this? | For the reviewer to ask |
| [KU-40](./cards/40-three-in-the-morning.md) | Moon A | If this breaks at 3 a.m., what do you check first? | Before it ships |
| [KU-41](./cards/41-know-it-works.md) | Moon 2 | How will you know that it works? | Before it ships |
| [KU-42](./cards/42-the-way-back.md) | Moon 3 | How do you go back, and have you tried it? | Before it ships |
| [KU-43](./cards/43-who-to-tell.md) | Moon 4 | Who has to hear about this before it goes live? | Before it ships |
| [KU-44](./cards/44-the-bill.md) | Moon 5 | What does this cost on a busy day? | Before it ships |
| [KU-45](./cards/45-whose-data.md) | Moon 6 | Whose data does this touch, and do they know? | Before it ships |
| [KU-46](./cards/46-right-order.md) | Moon 7 | What has to happen first, and what if it does not? | Before it ships |
| [KU-47](./cards/47-while-it-ships.md) | Moon 8 | What stops working while this goes out? | Before it ships |
| [KU-48](./cards/48-which-alarm.md) | Moon 9 | Which alarm goes off if this fails? | Before it ships |
| [KU-49](./cards/49-tomorrow-morning.md) | Moon 10 | What will you look at first tomorrow morning? | Before it ships |
| [KU-50](./cards/50-a-promise.md) | Moon J | What did you promise, and to whom? | Before it ships |
| [KU-51](./cards/51-in-a-year.md) | Moon Q | What will this look like in a year? | Before it ships |
| [KU-52](./cards/52-who-owns-it.md) | Moon K | Who owns this after today? | Before it ships |

<!-- cards:end -->

Each card also has a line on why it matters, a good answer and a weak one. They are in [`cards/`](./cards) and in `cards.json`.

A number, once given, keeps its meaning forever. Wording may improve. A question that changes its purpose gets a new number.

**How to read a card.** The symbol is the suit, and the letter or number beside it is the rank. Below the question is an ordinary object, engraved the way a banknote is: every tone is made of lines that follow the form. What is known is engraved. What is not known is left as blank paper, and nothing else on a card is white. When to ask a card is in the table above, not on the card.

## What a card cannot do

A card gets you an answer. It cannot tell you whether the answer is true. Neither can the gate, which only checks that a question was answered and that the answer mentions what the diff contains. Judging the answer is the human reviewer's job.

## Files

| You want | Take |
| --- | --- |
| A picture for a comment or a page | [`dist/png/`](./dist/png), 600 px wide, made to be shown at 300 |
| A picture at any size | [`dist/svg/`](./dist/svg) |
| To print at home | [A4](./dist/print/ku-cards-home-a4.pdf) or [US Letter](./dist/print/ku-cards-home-letter.pdf), nine to a sheet with cut lines, twelve sheets with backs |
| To send to a print shop | [Poker size, 63 x 88 mm](./dist/print/ku-cards-poker-63x88-bleed-3mm.pdf) with 3 mm bleed, fifty-two fronts and then the back |
| To order one deck online | [`dist/print/png/`](./dist/print/png), a picture of each front and of the back, 1650 x 2250 pixels, with bleed |
| Foil or raised varnish on the unknown part | [The spot mask](./dist/print/ku-cards-poker-63x88-spot-mask.pdf), page for page with the print shop file |
| The text | [`dist/cards.json`](./dist/cards.json) |

Printing at home: choose **actual size**, not "fit to page". For backs, print on both sides and flip on the **long edge**. The colours are sRGB. If your print shop wants CMYK, ask them to convert the file and to show you a proof.

Ordering online: services that print a single deck usually take one picture per card. These are for a card of 2.5 x 3.5 inches at 600 dpi. If a service asks for 825 x 1125 pixels, make them half the size. We have not ordered a deck from any of them yet, so look at their preview before you pay. To take all the files at once, [download the repository](https://github.com/vicenteopaso/ku-cards/archive/refs/heads/main.zip).

To link to a picture from elsewhere, use a tag so that it never changes under you:

```text
https://raw.githubusercontent.com/vicenteopaso/ku-cards/v0.1.0/dist/png/KU-01.png
```

Every card has alt text, in `cards.json` under `alt` and inside each SVG.

## Change or build them

Text and pictures cannot drift apart, because both are built from one small file per card.

```bash
npm ci
npm run engrave  # only after changing an object: cuts plates/ from engrave/models.mjs, takes minutes
npm run build    # writes dist/
npm run verify   # tests, then checks that dist/ matches the sources
```

See [CONTRIBUTING.md](./CONTRIBUTING.md), and [docs/adr](./docs/adr/README.md) for why things are the way they are.

## Licence

**Free to use, not to sell.** The cards (questions, pictures, print files and `cards.json`) are under [CC BY-NC 4.0](./LICENSES/CC-BY-NC-4.0.txt), with an [additional permission](./ADDITIONAL-PERMISSION.md) for work:

- Anyone, including companies, may use the cards internally and in their own repositories, CI and pull requests, and may print them for their own team.
- Nobody may sell the cards, or products made from them, without written permission from Vicente Opaso.

The build scripts are MIT. The fonts are under the SIL Open Font License. [LICENSE.md](./LICENSE.md) lists what falls under which.

## Credits

Made by Vicente Opaso. The idea grew out of a comment on one of his LinkedIn posts: see [CREDITS.md](./CREDITS.md).
