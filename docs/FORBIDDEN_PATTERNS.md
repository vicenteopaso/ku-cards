# Forbidden patterns

What must not be written here, and what to write instead. In a review, name the number: "FP-21: this test cannot fail".

The numbers are those of [web-app-sdd-template](https://github.com/vicenteopaso/web-app-sdd-template). Missing ones are about pages, servers, React or TypeScript, which are not here. What is forbidden for the deck itself, such as giving a number to another question, is in the [Constitution](./CONSTITUTION.md#the-deck).

## Security

### FP-01 Never bypass a security control

No wider permission in a workflow and no action without its commit "for now". Find out why the control stops something that should work.

### FP-02 Never commit a secret

Nothing here needs one, so a key in a file is always a mistake.

### FP-03 Never use what comes in without checking it

A card file is input too. `src/source.mjs` refuses a wrong one with the file and the reason.

## Accessibility

### FP-10 Never leave out or fake a text for a picture

"Picture of a card" says nothing. The text says what is drawn and what is missing.

### FP-11 Never turn off an accessibility check

Not for one card and not for one colour.

## Structure

### FP-13 Never import from one part into another

The linter stops it. The table is in [Architecture](./ARCHITECTURE.md).

### FP-15 Never go around the place that does a job

`theme.mjs` for the look, `source.mjs` for reading a card, and `art.mjs` for the pictures.

## Packages

### FP-20 Never add a package for a few lines

Each one can change the bytes of every picture.

## Tests

### FP-21 Never write a test that cannot fail

Break the thing on purpose once, and see that the test notices.

### FP-22 Never skip or loosen a test to go on

### FP-23 Never wait for a fixed time in a test

No test here waits, and none needs to.

### FP-24 Never compare what changes by itself

No date and no random number in `dist/`.

## Process

### FP-25 Never let a document fall behind

### FP-26 Never go around a hook or a check

No `--no-verify`, no push by force to a branch that others use, no job turned off.

### FP-27 Never commit local files

`node_modules/` stays out. `dist/` and `plates/` are the exception, on purpose ([ADR-0002](./adr/0002-commit-the-built-files.md)).

### FP-28 Never mix changes that have nothing to do with each other

### FP-29 Never call something finished when it is not

Say what is missing. An invented example is marked as invented.

## Adding one

Take the next number that the template does not use, write the reason and what to do instead, and add a check if a machine can find it. A number is never used twice.
