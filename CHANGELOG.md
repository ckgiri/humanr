# Changelog

## 1.0.1

- README: a comparison with pretty-bytes, pretty-ms, ms, humanize-duration, millify and timeago.js, with real outputs and bundle sizes.
- No code changes.

## 1.0.0

First release.

- `bytes` and `parseBytes`: file sizes in SI or binary units, bits, long names, signs and locales.
- `duration` and `parseDuration`: short, long and clock styles, the two largest units by default, with rounding that carries over.
- `number` and `percent`: compact numbers (1.2K, 1.5Cr with `en-IN`), full grouping and percentages.
- `ordinal`: 1st, 2nd, 3rd, with suffixes for other languages.
- `list`: "a, b, and c", "or" lists and "and 3 more".
- `ago`: "3 minutes ago", "yesterday", "in 2 weeks".
- Every function takes a `locale`, defaults to English, and never throws.
