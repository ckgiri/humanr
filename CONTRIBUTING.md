# Contributing to humanr

Thanks for helping! humanr formats bytes, durations, numbers, ordinals, lists and relative time for people, and parses sizes and durations back. Every unit, language and test case added makes it more useful for everyone.

Have a question or an idea? Start a [discussion](https://github.com/ckgiri/humanr/discussions).

## Ways to contribute

| You can… | How |
|---|---|
| Report an output that looks wrong | [Open a bug report](https://github.com/ckgiri/humanr/issues/new?template=bug-report.yml) with the input, options and locale |
| Add parsing aliases ("hrs", "mins", "Go" for French gigabytes…) | Open a PR with tests |
| Check a language you speak | Try the functions with your locale and report anything that reads oddly |
| Suggest a formatter or an option | [Open a feature request](https://github.com/ckgiri/humanr/issues/new?template=feature-request.yml) |
| Improve the docs | Typos, clearer wording, better examples. Small PRs are welcome without an issue |

New here? Look for issues labelled [good first issue](https://github.com/ckgiri/humanr/labels/good%20first%20issue).

## Set up

You need Node.js 18 or later.

```bash
git clone https://github.com/ckgiri/humanr.git
cd humanr
npm install
npm test           # all tests
npm run typecheck  # TypeScript
npm run build      # builds dist/
```

## Project layout

| Path | What's in it |
|---|---|
| [src/index.ts](src/index.ts) | The public exports |
| [src/bytes.ts](src/bytes.ts) | `bytes` and `parseBytes` |
| [src/duration.ts](src/duration.ts) | `duration` and `parseDuration` |
| [src/number.ts](src/number.ts) | `number`, `percent` and `ordinal` |
| [src/list.ts](src/list.ts) | `list` |
| [src/ago.ts](src/ago.ts) | `ago` |
| [src/intl.ts](src/intl.ts) | Cached Intl formatters, shared by every function |
| [test/humanr.test.ts](test/humanr.test.ts) | Tests |

## Rules that keep humanr reliable

1. **Zero dependencies.** Languages come from the runtime's built-in `Intl`, not from bundled locale data.
2. **Never throw.** Formatters return `""` for bad input; parsers return `undefined`. A bad locale falls back to English.
3. **Same output on server and client.** The default locale is `"en"`, never the runtime's default, so pages don't change during hydration.
4. **Every function stays tree-shakeable.** One import must not pull in the others.
5. **Round-trips hold.** `parseBytes(bytes(n))` and `parseDuration(duration(n))` give `n` back wherever the output is exact.

## Tests

For every change, add:

- the new case,
- a near miss that must not change,
- and, for locale changes, the output in at least one other language.

Run `npm test` and `npm run typecheck` before opening a PR.

## Pull requests

- Keep each PR focused on one thing; several small PRs beat one large one.
- Describe what changed and why, with an example input and output.
- All checks must pass: CI runs the type check, tests and build on Node 18, 20, 22 and 24.
- Don't bump the version or edit the changelog; that happens at release time.

## Releases

A maintainer adds a section for the new version at the top of [CHANGELOG.md](CHANGELOG.md), bumps the version and publishes to npm.

## Code of conduct

Be kind and assume good intent. Everyone taking part agrees to the [Code of Conduct](CODE_OF_CONDUCT.md).
