import { describe, expect, it } from "vitest";
import { ago, bytes, duration, list, number, ordinal, parseBytes, parseDuration, percent } from "../src/index";

describe("bytes", () => {
  it("uses about 3 significant digits", () => {
    expect(bytes(0)).toBe("0 B");
    expect(bytes(999)).toBe("999 B");
    expect(bytes(1000)).toBe("1 kB");
    expect(bytes(1536)).toBe("1.54 kB");
    expect(bytes(15_360)).toBe("15.4 kB");
    expect(bytes(153_600)).toBe("154 kB");
    expect(bytes(1_536_000)).toBe("1.54 MB");
    expect(bytes(3.2e12)).toBe("3.2 TB");
  });

  it("moves up a unit when rounding reaches it", () => {
    expect(bytes(999_960)).toBe("1 MB");
    expect(bytes(999_499)).toBe("999 kB");
  });

  it("supports binary units and bits", () => {
    expect(bytes(1024, { binary: true })).toBe("1 KiB");
    expect(bytes(1_536_000, { binary: true })).toBe("1.46 MiB");
    expect(bytes(1e6, { bits: true })).toBe("1 Mbit");
    expect(bytes(500, { bits: true })).toBe("500 bit");
    expect(bytes(2048, { bits: true, binary: true })).toBe("2 Kibit");
  });

  it("handles signs", () => {
    expect(bytes(-2500)).toBe("-2.5 kB");
    expect(bytes(2500, { signed: true })).toBe("+2.5 kB");
    expect(bytes(0, { signed: true })).toBe("0 B");
  });

  it("supports decimals, fixed, space and locale", () => {
    expect(bytes(1_500_000, { decimals: 2, fixed: true })).toBe("1.50 MB");
    expect(bytes(1_536_000, { decimals: 0 })).toBe("2 MB");
    expect(bytes(1_536_000, { space: false })).toBe("1.54MB");
    expect(bytes(1_536_000, { locale: "de" })).toBe("1,54 MB");
  });

  it("writes long unit names, localised where Intl knows them", () => {
    expect(bytes(1_500_000, { long: true })).toBe("1.5 megabytes");
    expect(bytes(1000, { long: true })).toBe("1 kilobyte");
    expect(bytes(1, { long: true })).toBe("1 byte");
    expect(bytes(1_500_000, { long: true, locale: "de" })).toBe("1,5 Megabyte");
    expect(bytes(2 * 1024 ** 2, { long: true, binary: true })).toBe("2 mebibytes");
    expect(bytes(3e18, { long: true })).toBe("3 exabytes");
  });

  it("stays in the largest unit for huge values", () => {
    expect(bytes(1e30)).toBe("1,000,000 YB");
  });

  it("returns an empty string for non-numbers", () => {
    for (const v of [NaN, Infinity, -Infinity, "12", null, undefined, {}]) expect(bytes(v as number)).toBe("");
  });
});

describe("parseBytes", () => {
  it("reads common forms", () => {
    expect(parseBytes("512")).toBe(512);
    expect(parseBytes("512 B")).toBe(512);
    expect(parseBytes("1.5 MB")).toBe(1_500_000);
    expect(parseBytes("1.5mb")).toBe(1_500_000);
    expect(parseBytes("1.5M")).toBe(1_500_000);
    expect(parseBytes("  2 GB ")).toBe(2e9);
    expect(parseBytes("10 megabytes")).toBe(10_000_000);
    expect(parseBytes(".5kb")).toBe(500);
    expect(parseBytes("1e3 kB")).toBe(1e6);
  });

  it("reads binary units", () => {
    expect(parseBytes("2GiB")).toBe(2 * 1024 ** 3);
    expect(parseBytes("1 kibibyte")).toBe(1024);
    expect(parseBytes("1 KB", { binary: true })).toBe(1024);
    expect(parseBytes("1,024 KB", { binary: true })).toBe(1024 * 1024);
  });

  it("round-trips with bytes()", () => {
    for (const n of [1000, 1_540_000, 3.2e12]) expect(parseBytes(bytes(n))).toBe(n);
  });

  it("returns undefined for anything else", () => {
    for (const v of ["", "abc", "MB", "1.5 XB", "1 kbit", "1 2 MB", "1.2.3 MB", null, 12]) expect(parseBytes(v as string)).toBeUndefined();
  });
});

describe("duration", () => {
  it("shows the two largest units by default", () => {
    expect(duration(0)).toBe("0ms");
    expect(duration(400)).toBe("400ms");
    expect(duration(1500)).toBe("1s 500ms");
    expect(duration(61_500)).toBe("1m 2s");
    expect(duration(5_400_500)).toBe("1h 30m");
    expect(duration(93_784_000)).toBe("1d 2h");
  });

  it("rounds the last unit and carries over", () => {
    expect(duration(3_599_600)).toBe("1h");
    expect(duration(59_999)).toBe("59s 999ms");
    expect(duration(119_600, { units: ["m", "s"], largest: 1 })).toBe("2m");
    expect(duration(119_600, { units: ["m", "s"], largest: 1, round: false })).toBe("1m");
  });

  it("honours largest and units", () => {
    expect(duration(93_784_000, { largest: 3 })).toBe("1d 2h 3m");
    expect(duration(93_784_000, { units: ["h", "m"] })).toBe("26h 3m");
    expect(duration(400, { units: ["s"] })).toBe("0s");
    expect(duration(3 * 31_557_600_000, { units: ["y", "mo", "d"] })).toBe("3y");
    expect(duration(1_209_600_000, { units: ["w", "d"] })).toBe("2w");
  });

  it("writes long, localised text", () => {
    expect(duration(90_000, { style: "long" })).toBe("1 minute, 30 seconds");
    expect(duration(3_600_000, { style: "long" })).toBe("1 hour");
    expect(duration(5_400_000, { style: "long", locale: "de" })).toBe("1 Stunde, 30 Minuten");
  });

  it("writes clock time", () => {
    expect(duration(5_400_000, { style: "clock" })).toBe("1:30:00");
    expect(duration(125_000, { style: "clock" })).toBe("2:05");
    expect(duration(0, { style: "clock" })).toBe("0:00");
    expect(duration(-65_000, { style: "clock" })).toBe("-1:05");
    expect(duration(97_200_000, { style: "clock" })).toBe("27:00:00");
  });

  it("handles negatives and bad input", () => {
    expect(duration(-5000)).toBe("-5s");
    expect(duration(-0.2)).toBe("0ms");
    expect(duration(NaN)).toBe("");
    expect(duration("5" as unknown as number)).toBe("");
  });
});

describe("parseDuration", () => {
  it("reads units and words", () => {
    expect(parseDuration("500")).toBe(500);
    expect(parseDuration("90s")).toBe(90_000);
    expect(parseDuration("1h 30m")).toBe(5_400_000);
    expect(parseDuration("1h30m")).toBe(5_400_000);
    expect(parseDuration("1.5 days")).toBe(129_600_000);
    expect(parseDuration("2 Weeks")).toBe(1_209_600_000);
    expect(parseDuration("1 hour and 15 minutes")).toBe(4_500_000);
    expect(parseDuration("1h, 2m")).toBe(3_720_000);
    expect(parseDuration("250 ms")).toBe(250);
    expect(parseDuration("1 yr")).toBe(31_557_600_000);
  });

  it("reads clock time", () => {
    expect(parseDuration("1:30:00")).toBe(5_400_000);
    expect(parseDuration("2:05")).toBe(125_000);
    expect(parseDuration("0:01.5")).toBe(1500);
  });

  it("reads a leading sign", () => {
    expect(parseDuration("-90s")).toBe(-90_000);
    expect(parseDuration("+1m")).toBe(60_000);
  });

  it("round-trips with duration()", () => {
    for (const n of [5_400_000, 61_000, 93_600_000]) expect(parseDuration(duration(n))).toBe(n);
  });

  it("returns undefined for anything else", () => {
    for (const v of ["", " ", "banana", "1h 30", "1 parsec", "h", "1:75", "--1s", null, 5]) expect(parseDuration(v as string)).toBeUndefined();
  });
});

describe("number and percent", () => {
  it("formats compact numbers", () => {
    expect(number(999)).toBe("999");
    expect(number(1234)).toBe("1.2K");
    expect(number(999_999)).toBe("1M");
    expect(number(1_500_000)).toBe("1.5M");
    expect(number(-2500)).toBe("-2.5K");
    expect(number(1234, { signed: true })).toBe("+1.2K");
    expect(number(1_234_567, { long: true })).toBe("1.2 million");
    expect(number(1234, { decimals: 0 })).toBe("1K");
  });

  it("uses lakh and crore with en-IN", () => {
    expect(number(150_000, { locale: "en-IN" })).toBe("1.5L");
    expect(number(15_000_000, { locale: "en-IN" })).toBe("1.5Cr");
    expect(number(1_234_567, { locale: "en-IN", compact: false })).toBe("12,34,567");
  });

  it("formats full numbers", () => {
    expect(number(1_234_567.891, { compact: false })).toBe("1,234,567.89");
    expect(number(1_234_567.891, { compact: false, locale: "de" })).toBe("1.234.567,89");
  });

  it("formats percentages", () => {
    expect(percent(0.256)).toBe("26%");
    expect(percent(0.2567, { decimals: 1 })).toBe("25.7%");
    expect(percent(0.12, { signed: true })).toBe("+12%");
    expect(percent(-0.05)).toBe("-5%");
  });

  it("falls back to English for a bad locale", () => {
    expect(number(1234, { locale: "xx-INVALID-@@" })).toBe("1.2K");
  });

  it("returns an empty string for non-numbers", () => {
    expect(number(NaN)).toBe("");
    expect(percent(Infinity)).toBe("");
  });
});

describe("ordinal", () => {
  it("uses English suffixes", () => {
    const got = [1, 2, 3, 4, 11, 12, 13, 21, 22, 23, 101, 111, 112, 1002, 0, -1].map((n) => ordinal(n));
    expect(got).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "23rd", "101st", "111th", "112th", "1,002nd", "0th", "-1st"]);
  });

  it("takes suffixes for other languages", () => {
    const fr = { locale: "fr", suffixes: { one: "er", other: "e" } };
    expect(ordinal(1, fr)).toBe("1er");
    expect(ordinal(2, fr)).toBe("2e");
  });

  it("returns an empty string for non-integers", () => {
    expect(ordinal(1.5)).toBe("");
    expect(ordinal(NaN)).toBe("");
  });
});

describe("list", () => {
  it("joins items", () => {
    expect(list([])).toBe("");
    expect(list(["Ann"])).toBe("Ann");
    expect(list(["Ann", "Ben"])).toBe("Ann and Ben");
    expect(list(["Ann", "Ben", "Cat"])).toBe("Ann, Ben, and Cat");
    expect(list(["Ann", "Ben", "Cat"], { locale: "en-GB" })).toBe("Ann, Ben and Cat");
    expect(list(["tea", "coffee"], { type: "or" })).toBe("tea or coffee");
    expect(list(["5 ft", "2 in"], { type: "unit" })).toBe("5 ft, 2 in");
  });

  it("limits long lists", () => {
    expect(list(["a", "b", "c", "d", "e"], { limit: 2 })).toBe("a, b, and 3 more");
    expect(list(["a", "b", "c"], { limit: 2, more: (n) => `${n} other${n === 1 ? "" : "s"}` })).toBe("a, b, and 1 other");
    expect(list(["a", "b"], { limit: 2 })).toBe("a and b");
  });

  it("accepts any iterable and values", () => {
    expect(list(new Set([1, 2, 3]))).toBe("1, 2, and 3");
    expect(list(null)).toBe("");
  });

  it("localises", () => {
    expect(list(["a", "b", "c"], { locale: "de" })).toBe("a, b und c");
  });
});

describe("ago", () => {
  const now = Date.UTC(2026, 0, 15, 12);
  const at = (seconds: number, o = {}) => ago(now + seconds * 1000, { now, ...o });

  it("picks a sensible unit", () => {
    expect(at(-10)).toBe("now");
    expect(at(-180)).toBe("3 minutes ago");
    expect(at(7200)).toBe("in 2 hours");
    expect(at(-86_400)).toBe("yesterday");
    expect(at(86_400)).toBe("tomorrow");
    expect(at(-3 * 86_400)).toBe("3 days ago");
    expect(at(-14 * 86_400)).toBe("2 weeks ago");
    expect(at(-40 * 86_400)).toBe("last month");
    expect(at(-100 * 86_400)).toBe("3 months ago");
    expect(at(-2 * 365 * 86_400)).toBe("2 years ago");
  });

  it("supports numeric, style and locale", () => {
    expect(at(-10, { numeric: "always" })).toBe("10 seconds ago");
    expect(at(-86_400, { numeric: "always" })).toBe("1 day ago");
    expect(at(-180, { style: "short" })).toBe("3 min. ago");
    expect(at(-180, { locale: "de" })).toBe("vor 3 Minuten");
  });

  it("accepts dates, timestamps and strings", () => {
    expect(ago(new Date(now - 60_000 * 5), { now })).toBe("5 minutes ago");
    expect(ago("2026-01-14T12:00:00Z", { now })).toBe("yesterday");
    expect(ago(now, { now: new Date(now + 3_600_000) })).toBe("1 hour ago");
  });

  it("uses the real clock by default", () => {
    expect(ago(Date.now() - 5 * 60_000)).toBe("5 minutes ago");
  });

  it("returns an empty string for an invalid date", () => {
    expect(ago("nope", { now })).toBe("");
    expect(ago(NaN)).toBe("");
    expect(ago(now, { now: "nope" })).toBe("");
  });
});
