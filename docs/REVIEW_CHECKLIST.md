# Review checklist

For what CI cannot judge. Read the parts that the change touches. An open point in **Truth**, **Security** or **Accessibility** stops the merge.

## Truth

- [ ] The three answers in the pull request are believable, and say what was not checked
- [ ] Nothing claims that a card or the check can tell whether an answer is true

## Scope

- [ ] The change does what was asked and nothing else
- [ ] The spec says it, or it is a small change ([how to tell](./SDD_GUIDE.md))
- [ ] A choice that somebody could undo by accident has a decision record

## A card

- [ ] The number keeps its purpose
- [ ] One question, that a person could ask out loud, and hard to answer with "yes"
- [ ] Readable at 300 px, with the white part seen first
- [ ] The alt text matches the picture

## Accessibility

- [ ] The question is clear without the picture, and the alt text without the question
- [ ] Still clear without colour

## Security

- [ ] No permission in a workflow is wider, and every action is pinned by commit
- [ ] A new package is worth it, and it does not change a byte in `dist/` that should stay

## Tests

- [ ] Each new requirement has a test that could fail
- [ ] A fixed fault has a test that would have found it
- [ ] No test was skipped, removed or loosened

## Documents

- [ ] `sdd.yaml`, the documents and the changelog match the change
- [ ] A new file in `dist/` is in the README, and its path can stay forever
