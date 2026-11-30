<div align="center">

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ckgiri/humanr/main/docs/humanr-logo-dark.png">
    <img src="https://raw.githubusercontent.com/ckgiri/humanr/main/docs/humanr-logo.png" alt="humanr" width="300">
  </picture>
</h1>

<h3>Bytes, durations, numbers, lists and "3 minutes ago", formatted for humans.</h3>

<p>
  <a href="https://www.npmjs.com/package/humanr"><img src="https://img.shields.io/npm/v/humanr?color=blue" alt="npm version"></a>
  <a href="https://github.com/ckgiri/humanr/actions/workflows/ci.yml"><img src="https://github.com/ckgiri/humanr/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://www.npmjs.com/package/humanr?activeTab=dependencies"><img src="https://img.shields.io/badge/dependencies-0-brightgreen" alt="zero dependencies"></a>
  <a href="https://www.npmjs.com/package/humanr"><img src="https://img.shields.io/npm/types/humanr" alt="TypeScript types included"></a>
  <a href="LICENSE"><img src="https://img.shields.io/npm/l/humanr" alt="MIT license"></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/contributions-welcome-brightgreen" alt="contributions welcome"></a>
</p>

<p>
  <a href="https://ckgiri.github.io/humanr/"><b>Try it live</b></a> ·
  <a href="#installation">Installation</a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#bytes">Bytes</a> ·
  <a href="#durations">Durations</a> ·
  <a href="#numbers-and-percentages">Numbers</a> ·
  <a href="#ordinals">Ordinals</a> ·
  <a href="#lists">Lists</a> ·
  <a href="#relative-time">Relative time</a> ·
  <a href="#languages">Languages</a> ·
  <a href="#how-it-compares">How it compares</a> ·
  <a href="#contributing">Contributing</a> ·
  <a href="#sponsors">Sponsors</a>
</p>

</div>

**humanr** is a lightweight, zero-dependency library that turns raw values into text people read easily: file sizes, durations, big numbers, percentages, ordinals, lists and relative time. It also parses sizes and durations back, and speaks every language your runtime does through the built-in `Intl` APIs.

**[Try it live →](https://ckgiri.github.io/humanr/)** format any value with every function and option, in 11 languages.

```js
import { bytes, duration, number, ordinal, list, ago } from "humanr";

bytes(1536000);                        // "1.54 MB"
duration(5400000);                     // "1h 30m"
number(15000000, { locale: "en-IN" }); // "1.5Cr"
ordinal(22);                           // "22nd"
list(["Ann", "Ben", "Cat", "Dev"], { limit: 2 }); // "Ann, Ben, and 2 more"
ago(Date.now() - 180000);              // "3 minutes ago"
```

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/ckgiri/humanr/main/docs/humanr-preview-dark.png">
    <img src="https://raw.githubusercontent.com/ckgiri/humanr/main/docs/humanr-preview.png" alt="Code calling humanr's bytes, duration, number, percent, ordinal, list, ago and parseDuration with their real outputs, next to an app showing a file size, a video length, 1.5Cr views, 12.4K followers, a list of names and relative times, plus the same values in German, Hindi and Japanese." width="100%">
  </picture>
</p>

## ✨ Features

- 📦 **One package, seven jobs**: `bytes`, `duration`, `number`, `percent`, `ordinal`, `list` and `ago`
- ↩️ **Parses back**: `parseBytes("1.5 MB")` and `parseDuration("1h 30m")`, for config files, CLI flags and form fields
- 🌍 **Every language, no locale files**: German, Hindi, Japanese and the rest come from the runtime's `Intl`, so nothing extra is bundled
- 🇮🇳 **Lakh and crore**: `number(15000000, { locale: "en-IN" })` gives "1.5Cr"
- 🎯 **Sensible rounding**: about 3 significant digits for sizes, the two largest units for durations, and 999.96 kB becomes "1 MB", not "1000 kB"
- 🔁 **Same output on server and client**: English by default, never the machine's locale, so React and Next.js pages don't flicker during hydration
- 🛡️ **Never throws**: bad input gives `""` from formatters and `undefined` from parsers; a bad locale falls back to English
- 🌲 **Tree-shakeable**: import one function and only that function ships
- ⚡ **Small and fast**: 2.8 KB minified and gzipped for all nine functions, about 1 KB for one; `Intl` formatters are created once and cached
- 📦 **Zero dependencies**: Node.js 18+, browsers, Deno, Bun and edge runtimes, ESM and CommonJS, with TypeScript types

## Installation

```bash
npm install humanr
```

## Quick start

```js
import { bytes, parseBytes, duration, parseDuration, number, percent, ordinal, list, ago } from "humanr";

bytes(file.size);                 // "2.31 MB"
duration(performance.now() - t0); // "1s 250ms"
number(followers);                // "12.4K"
percent(0.256);                   // "26%"
ordinal(place);                   // "3rd"
list(tags);                       // "react, node, and typescript"
ago(post.createdAt);              // "yesterday"

parseBytes("10 MB");              // 10000000
parseDuration("1h 30m");          // 5400000
```

CommonJS works too: `const { bytes } = require("humanr")`.

## Bytes

```js
bytes(0);                                 // "0 B"
bytes(1536);                              // "1.54 kB"
bytes(15360);                             // "15.4 kB"
bytes(1536000);                           // "1.54 MB"
bytes(999960);                            // "1 MB"
bytes(1536000, { binary: true });         // "1.46 MiB"
bytes(1e6, { bits: true });               // "1 Mbit"
bytes(-2500);                             // "-2.5 kB"
bytes(2500, { signed: true });            // "+2.5 kB"
bytes(1500000, { long: true });           // "1.5 megabytes"
bytes(1500000, { long: true, locale: "de" }); // "1,5 Megabyte"
bytes(1500000, { decimals: 2, fixed: true }); // "1.50 MB"
bytes(1536000, { space: false });         // "1.54MB"
```

| Option | Default | What it does |
|---|---|---|
| `binary` | `false` | Powers of 1024 with KiB, MiB, GiB |
| `bits` | `false` | The value is in bits: kbit, Mbit, Gbit |
| `decimals` | about 3 significant digits | Maximum decimal places |
| `fixed` | `false` | Always show `decimals` places |
| `long` | `false` | Full unit names, localised where `Intl` knows the unit |
| `space` | `true` | A space between the number and the unit |
| `signed` | `false` | "+" for positive values |
| `locale` | `"en"` | Number format, e.g. `"de"` gives "1,54 MB" |

### parseBytes

```js
parseBytes("512");                    // 512
parseBytes("1.5 MB");                 // 1500000
parseBytes("1.5mb");                  // 1500000
parseBytes("2 GiB");                  // 2147483648
parseBytes("10 megabytes");           // 10000000
parseBytes("1 KB", { binary: true }); // 1024, the way Windows counts
parseBytes("lots");                   // undefined
```

"KiB", "MiB" and "kibibytes" are always powers of 1024. "KB" and "MB" are powers of 1000 unless you pass `{ binary: true }`.

## Durations

```js
duration(400);                        // "400ms"
duration(1500);                       // "1s 500ms"
duration(61500);                      // "1m 2s"
duration(5400500);                    // "1h 30m"
duration(93784000);                   // "1d 2h"
duration(93784000, { largest: 3 });   // "1d 2h 3m"
duration(93784000, { units: ["h", "m"] }); // "26h 3m"
duration(3599600);                    // "1h" (59m 59.6s rounds up)
duration(90000, { style: "long" });   // "1 minute, 30 seconds"
duration(5400000, { style: "long", locale: "de" }); // "1 Stunde, 30 Minuten"
duration(5400000, { style: "clock" }); // "1:30:00"
duration(125000, { style: "clock" });  // "2:05"
```

| Option | Default | What it does |
|---|---|---|
| `style` | `"short"` | `"short"`: "1h 30m". `"long"`: "1 hour, 30 minutes". `"clock"`: "1:30:00" |
| `largest` | `2` | How many units to show at most |
| `units` | `["d", "h", "m", "s", "ms"]` | Units that may be used, from `y`, `mo`, `w`, `d`, `h`, `m`, `s`, `ms` |
| `round` | `true` | Round the last unit shown, or cut it off with `false` |
| `locale` | `"en"` | Language for the `"long"` style |

A year is 365.25 days and a month is a twelfth of that.

### parseDuration

```js
parseDuration("500");                   // 500 (plain numbers are milliseconds)
parseDuration("90s");                   // 90000
parseDuration("1h 30m");                // 5400000
parseDuration("1.5 days");              // 129600000
parseDuration("1 hour and 15 minutes"); // 4500000
parseDuration("1:30:00");               // 5400000
parseDuration("-90s");                  // -90000
parseDuration("soon");                  // undefined
```

It understands `ms`, `s`, `sec`, `m`, `min`, `h`, `hr`, `d`, `w`, `wk`, `mo`, `y`, `yr` and their full names, in any case, with or without spaces.

## Numbers and percentages

```js
number(999);                          // "999"
number(1234);                         // "1.2K"
number(999999);                       // "1M"
number(1234567, { long: true });      // "1.2 million"
number(1234, { signed: true });       // "+1.2K"
number(150000, { locale: "en-IN" });  // "1.5L"
number(15000000, { locale: "en-IN" }); // "1.5Cr"
number(1234567.891, { compact: false }); // "1,234,567.89"
number(1234567, { compact: false, locale: "en-IN" }); // "12,34,567"

percent(0.256);                       // "26%"
percent(0.2567, { decimals: 1 });     // "25.7%"
percent(0.12, { signed: true });      // "+12%"
```

| Option | Default | What it does |
|---|---|---|
| `compact` | `true` | 1.2K and 3.4M; `false` gives full grouping |
| `long` | `false` | "1.2 thousand" instead of "1.2K" |
| `decimals` | `1` compact, `2` otherwise (`0` for `percent`) | Maximum decimal places |
| `signed` | `false` | "+" for positive values |
| `locale` | `"en"` | Number format and compact words |

## Ordinals

```js
ordinal(1);    // "1st"
ordinal(2);    // "2nd"
ordinal(3);    // "3rd"
ordinal(11);   // "11th"
ordinal(22);   // "22nd"
ordinal(113);  // "113th"
ordinal(1002); // "1,002nd"

// Other languages: give the suffix for each plural category
ordinal(1, { locale: "fr", suffixes: { one: "er", other: "e" } }); // "1er"
ordinal(2, { locale: "fr", suffixes: { one: "er", other: "e" } }); // "2e"
```

## Lists

```js
list(["Ann"]);                                 // "Ann"
list(["Ann", "Ben"]);                          // "Ann and Ben"
list(["Ann", "Ben", "Cat"]);                   // "Ann, Ben, and Cat"
list(["Ann", "Ben", "Cat"], { locale: "en-GB" }); // "Ann, Ben and Cat"
list(["tea", "coffee"], { type: "or" });       // "tea or coffee"
list(["a", "b", "c", "d", "e"], { limit: 2 }); // "a, b, and 3 more"
list(names, { limit: 2, more: (n) => `${n} others` }); // "Ann, Ben, and 3 others"
list(["a", "b", "c"], { locale: "de" });       // "a, b und c"
```

| Option | Default | What it does |
|---|---|---|
| `type` | `"and"` | `"and"`, `"or"`, or `"unit"` for "5 ft, 2 in" |
| `style` | `"long"` | `"short"` and `"narrow"` are shorter in some languages |
| `limit` | none | Show at most this many items, then "N more" |
| `more` | `` (n) => `${n} more` `` | The text for the hidden items |
| `locale` | `"en"` | Language and punctuation |

## Relative time

```js
ago(Date.now() - 10000);   // "now"
ago(Date.now() - 180000);  // "3 minutes ago"
ago(Date.now() + 7200000); // "in 2 hours"
ago(yesterday);            // "yesterday"
ago(twoWeeksAgo);          // "2 weeks ago"
ago(fortyDaysAgo);         // "last month"
ago("2024-01-15", { now: "2026-01-15" }); // "2 years ago"

ago(date, { numeric: "always" }); // "1 day ago" instead of "yesterday"
ago(date, { style: "short" });    // "3 min. ago"
ago(date, { locale: "hi" });      // "3 मिनट पहले"
ago(date, { now: renderedAt });   // compare with a fixed time
```

It takes a `Date`, a timestamp in milliseconds or a date string. Under 45 seconds is "now"; then minutes up to 45, hours up to 22, days up to a week, weeks up to a month, months up to 11 and a half, then years.

| Option | Default | What it does |
|---|---|---|
| `now` | the current time | The time to compare with. Pass the same value on the server and the client to keep the output identical |
| `numeric` | `"auto"` | `"auto"` allows "yesterday" and "now"; `"always"` gives "1 day ago" |
| `style` | `"long"` | `"short"`: "3 min. ago" |
| `locale` | `"en"` | Language |

## Languages

Every function takes a `locale`. humanr uses the runtime's `Intl` APIs, so it supports whatever languages your browser, Node.js, Deno or Bun supports, without shipping any locale data.

```js
bytes(1536000, { locale: "de" });                   // "1,54 MB"
duration(5400000, { style: "long", locale: "ja" }); // "1 時間 30 分"
number(1234567, { locale: "hi" });                  // "12.3 लाख"
list(["a", "b", "c"], { locale: "es" });            // "a, b y c"
ago(lastWeek, { locale: "fr" });                    // "la semaine dernière"
```

The default is always `"en"`, never the machine's locale, so a page rendered on a server in one country shows the same text in a browser in another. To use the visitor's language, pass `navigator.language`.

## How it compares

humanr does the jobs of six popular single-purpose packages with one API. They're good at their one job; humanr is for when you need several of them and want them to agree on rounding, languages and bad input.

Every output below is real: humanr 1.0.0 and each package's latest version, called with the same inputs on Node.js.

**File sizes** match pretty-bytes exactly for normal input:

| Input | humanr `bytes()` | pretty-bytes |
|---|---|---|
| `1536000` | 1.54 MB | 1.54 MB |
| `999960` | 1 MB | 1 MB |
| `1536000`, binary | 1.46 MiB | 1.46 MiB |
| `1536000`, German | 1,54 MB | 1,54 MB |
| `1500000`, long | 1.5 megabytes | not supported |
| `NaN` | `""` | throws TypeError |

**Parsing durations**: humanr reads compound and clock formats that `ms` doesn't:

| Input | humanr `parseDuration()` | ms |
|---|---|---|
| `"90s"` | 90000 | 90000 |
| `"1.5 days"` | 129600000 | 129600000 |
| `"1h 30m"` | 5400000 | undefined |
| `"1 hour and 15 minutes"` | 4500000 | undefined |
| `"1:30:00"` | 5400000 | undefined |

`ms` doesn't parse file sizes; humanr has `parseBytes("1.5 MB")` too.

**Formatting durations**: humanr shows the two largest units by default, so long durations stay short. Use `largest` to show more:

| Input (ms) | humanr `duration()` | pretty-ms | ms | humanize-duration |
|---|---|---|---|---|
| `5400500` | 1h 30m | 1h 30m 0.5s | 2h | 1 hour, 30 minutes, 0.5 seconds |
| `93784000` | 1d 2h | 1d 2h 3m 4s | 1d | 1 day, 2 hours, 3 minutes, 4 seconds |
| `5400000`, long | 1 hour, 30 minutes | 1 hour 30 minutes | 2 hours | 1 hour, 30 minutes |
| `5400000`, German | 1 Stunde, 30 Minuten | not supported | not supported | 1 Stunde, 30 Minuten |
| `NaN` | `""` | throws TypeError | throws Error | "0 seconds" |

**Compact numbers**: the same for English; humanr also follows each language's own words:

| Input | humanr `number()` | millify |
|---|---|---|
| `1234` | 1.2K | 1.2K |
| `1500000` | 1.5M | 1.5M |
| `15000000`, `en-IN` | 1.5Cr | 15M |
| `1500000`, German | 1,5 Mio. | 1,5M |
| `NaN` | `""` | "NaN" (and a console warning) |

**Relative time**: humanr gets every language from `Intl`; timeago.js needs each language registered first, and falls back to English otherwise:

| Input | humanr `ago()` | timeago.js |
|---|---|---|
| 3 minutes ago | 3 minutes ago | 3 minutes ago |
| 1 day ago | yesterday | 1 day ago |
| 40 days ago | last month | 1 month ago |
| 3 minutes ago, German | vor 3 Minuten | 3 minutes ago |
| 3 minutes ago, Hindi | 3 मिनट पहले | 3 minutes ago |
| `"nope"` (invalid date) | `""` | "just now" |

**Bundle size**, minified and gzipped with esbuild:

| What you import | Size |
|---|---|
| humanr, all nine functions | **2.8 KB** |
| humanr, one function (`bytes`, `duration` or `ago`) | 0.7–1.0 KB |
| pretty-bytes + pretty-ms + ms + humanize-duration + millify + timeago.js | 11.0 KB |

humanize-duration is 7.0 KB of that because it bundles its own translations; humanr uses the ones already in the browser.

## Contributing

**humanr is open source and contributions are welcome.** Good places to start:

- **Parsing aliases** for more units and spellings.
- **Languages**: try the functions in a language you speak and report anything that reads oddly.
- **New formatters** that fit the same rules: zero dependencies, never throw.

```bash
git clone https://github.com/ckgiri/humanr.git
cd humanr
npm install
npm test
```

Please open an [issue](https://github.com/ckgiri/humanr/issues) before a large change.

[CONTRIBUTING.md](CONTRIBUTING.md) covers setup, the project layout and the rules that keep humanr reliable. Questions and ideas are welcome in [Discussions](https://github.com/ckgiri/humanr/discussions), and everyone taking part follows the [Code of Conduct](CODE_OF_CONDUCT.md).

## Sponsors

**Free and open source, MIT-licensed.** If this project saves you or your team time, sponsoring is the best way to give back. It funds maintenance, security fixes and new features across all my open-source packages, so they stay reliable, independent and free for everyone.

<p>
  <a href="https://github.com/sponsors/ckgiri"><img src="https://img.shields.io/badge/Sponsor-ckgiri-ea4aaa?logo=githubsponsors&logoColor=white" alt="Sponsor ckgiri on GitHub"></a>
</p>

| Sponsor as | You get |
|---|---|
| **A company** | Your logo here, with a link to your site, and early answers on issues that affect you |
| **An individual** | Your name here, and my thanks |

Thank you to everyone who supports this work. Your logo or name could be the first one here: [become a sponsor](https://github.com/sponsors/ckgiri).

## Changelog

See [CHANGELOG.md](CHANGELOG.md).

## License

[MIT](LICENSE) © CK Giri
