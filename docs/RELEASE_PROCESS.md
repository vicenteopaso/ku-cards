# Releases

A release is a tag. Pull requests elsewhere link to pictures at that tag, so it never moves (CONSTITUTION-23).

## Which number

| Change | Version |
| --- | --- |
| Better wording, a better picture | Patch |
| A new card or a new file | Minor |
| Something removed, or another shape of `cards.json` | Major |

## Steps

1. Set the version in `deck.json` and `package.json`, and give it a heading in `CHANGELOG.md`. A test compares them.
2. `npm run build`, then `npm run verify`.
3. Merge the pull request.
4. The owner tags the merge commit: `git tag v0.1.0 && git push origin v0.1.0`. A rule on GitHub then refuses to move or delete it.
5. Open one picture at its new address, `https://raw.githubusercontent.com/vicenteopaso/ku-cards/<tag>/dist/png/KU-01.png`.
6. In [ku-cards-gate](https://github.com/vicenteopaso/ku-cards-gate), take over the new `cards.json`, and in the repository of the site the cards and their pictures.

## If a release is wrong

Do not touch the tag. Fix it and release the next patch.
