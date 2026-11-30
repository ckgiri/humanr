import { isNum, numberFormat, pluralRules, type Locale } from "./intl.js";

export interface NumberOptions {
  /** Short form: 1.2K, 3.4M; with locale "en-IN": 1.5L, 2.3Cr. Set false for full grouping: 1,234,567. Default: true. */
  compact?: boolean;
  /** Words instead of letters: "1.2 thousand", "3.4 million". Default: false. */
  long?: boolean;
  /** Maximum decimal places. Default: 1 when compact, 2 otherwise. */
  decimals?: number;
  /** Show "+" for positive values. Default: false. */
  signed?: boolean;
  /** Default: "en". */
  locale?: Locale;
}

const clampDigits = (d: number | undefined, fallback: number) => (d === undefined ? fallback : Math.max(0, Math.min(20, Math.floor(d) || 0)));

/** Format a number for people: `number(1234)` → "1.2K", `number(15_000_000, { locale: "en-IN" })` → "1.5Cr". Returns "" for non-numbers. */
export function number(value: number, options: NumberOptions = {}): string {
  if (!isNum(value)) return "";
  const compact = options.compact !== false;
  return numberFormat(options.locale, {
    notation: compact ? "compact" : "standard",
    compactDisplay: options.long ? "long" : "short",
    maximumFractionDigits: clampDigits(options.decimals, compact ? 1 : 2),
    signDisplay: options.signed ? "exceptZero" : "auto",
  }).format(value);
}

export interface PercentOptions {
  /** Maximum decimal places. Default: 0. */
  decimals?: number;
  /** Show "+" for positive values, for changes like "+12%". Default: false. */
  signed?: boolean;
  /** Default: "en". */
  locale?: Locale;
}

/** Format a ratio as a percentage: `percent(0.256)` → "26%". Returns "" for non-numbers. */
export function percent(ratio: number, options: PercentOptions = {}): string {
  if (!isNum(ratio)) return "";
  return numberFormat(options.locale, {
    style: "percent",
    maximumFractionDigits: clampDigits(options.decimals, 0),
    signDisplay: options.signed ? "exceptZero" : "auto",
  }).format(ratio);
}

export interface OrdinalOptions {
  /** Suffix per plural category for other languages, e.g. French `{ one: "er", other: "e" }`. Default: English st, nd, rd, th. */
  suffixes?: Partial<Record<Intl.LDMLPluralRule, string>>;
  /** Locale for the plural rules and the number. Default: "en". */
  locale?: Locale;
}

const EN: Partial<Record<Intl.LDMLPluralRule, string>> = { one: "st", two: "nd", few: "rd", other: "th" };

/** `ordinal(1)` → "1st", `ordinal(22)` → "22nd", `ordinal(113)` → "113th". Returns "" for non-integers. */
export function ordinal(value: number, options: OrdinalOptions = {}): string {
  if (!Number.isInteger(value)) return "";
  const suffixes = options.suffixes ?? EN;
  const category = pluralRules(options.locale, { type: "ordinal" }).select(value);
  return numberFormat(options.locale, { maximumFractionDigits: 0 }).format(value) + (suffixes[category] ?? suffixes.other ?? "");
}
