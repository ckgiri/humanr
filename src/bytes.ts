import { isNum, numberFormat, type Locale } from "./intl.js";

export interface BytesOptions {
  /** Use powers of 1024 and KiB, MiB, GiB. Default: false (powers of 1000 and kB, MB, GB). */
  binary?: boolean;
  /** The value is in bits: kbit, Mbit, Gbit. Default: false. */
  bits?: boolean;
  /** Maximum decimal places. Default: about 3 significant digits (1.34 MB, 13.4 MB, 134 MB). */
  decimals?: number;
  /** Always show `decimals` places, e.g. "1.50 MB". Default: false. */
  fixed?: boolean;
  /** Full unit names: "1.5 megabytes". Localised with `locale` where Intl supports the unit. Default: false. */
  long?: boolean;
  /** Put a space between the number and the unit. Default: true. */
  space?: boolean;
  /** Show "+" for positive values, for differences. Default: false. */
  signed?: boolean;
  /** Locale for the number, e.g. "de" gives "1,5 MB". Default: "en". */
  locale?: Locale;
}

const P = ["", "k", "M", "G", "T", "P", "E", "Z", "Y"];
const SI_WORDS = ["", "kilo", "mega", "giga", "tera", "peta", "exa", "zetta", "yotta"];
const IEC_WORDS = ["", "kibi", "mebi", "gibi", "tebi", "pebi", "exbi", "zebi", "yobi"];
/** Units Intl can localise (ECMA-402 sanctioned units). */
const INTL_UNITS = new Set(["byte", "kilobyte", "megabyte", "gigabyte", "terabyte", "petabyte", "bit", "kilobit", "megabit", "gigabit", "terabit"]);

function unitName(i: number, o: BytesOptions): string {
  const kind = o.bits ? "bit" : "byte";
  if (o.long) return (o.binary ? IEC_WORDS : SI_WORDS)[i] + kind;
  if (i === 0) return o.bits ? "bit" : "B";
  const prefix = o.binary ? P[i]!.toUpperCase() + "i" : P[i]!;
  return prefix + (o.bits ? "bit" : "B");
}

const round = (n: number, digits: number) => Math.round(n * 10 ** digits) / 10 ** digits;

/**
 * Format a number of bytes: `bytes(1536000)` → "1.54 MB", `bytes(1536000, { binary: true })` → "1.46 MiB".
 * Returns "" for anything that isn't a finite number.
 */
export function bytes(value: number, options: BytesOptions = {}): string {
  if (!isNum(value)) return "";
  const o = options;
  const base = o.binary ? 1024 : 1000;
  const last = P.length - 1;

  let abs = Math.abs(value);
  let i = 0;
  while (abs >= base && i < last) {
    abs /= base;
    i++;
  }
  const places = (n: number) =>
    o.decimals !== undefined ? Math.max(0, Math.min(20, Math.floor(o.decimals) || 0)) : i === 0 ? 0 : n >= 100 ? 0 : n >= 10 ? 1 : 2;
  let digits = places(abs);
  let rounded = round(abs, digits);
  // 999.96 kB rounds to 1000 kB: show "1 MB" instead.
  if (rounded >= base && i < last) {
    i++;
    abs = rounded / base;
    digits = places(abs);
    rounded = round(abs, digits);
  }
  const signed = value < 0 ? -rounded : rounded;
  const signDisplay = o.signed ? "exceptZero" : "auto";
  const minimumFractionDigits = o.fixed ? digits : 0;
  const name = unitName(i, o);

  if (o.long && INTL_UNITS.has(name)) {
    return numberFormat(o.locale, { style: "unit", unit: name, unitDisplay: "long", maximumFractionDigits: digits, minimumFractionDigits, signDisplay }).format(signed);
  }
  const num = numberFormat(o.locale, { maximumFractionDigits: digits, minimumFractionDigits, signDisplay }).format(signed);
  const unit = o.long && rounded !== 1 ? name + "s" : name;
  return num + (o.space === false ? "" : " ") + unit;
}

export interface ParseBytesOptions {
  /** Treat "KB", "MB" and "k" as powers of 1024, like Windows and the `bytes` package. "KiB" is always 1024. Default: false (1000). */
  binary?: boolean;
}

const NUM = /^([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*([a-z]*)$/i;

/**
 * Parse a size such as "1.5 MB", "512kb", "2 GiB" or "10 megabytes" into bytes.
 * A plain number is bytes. Returns `undefined` when the text isn't a size.
 */
export function parseBytes(text: string, options: ParseBytesOptions = {}): number | undefined {
  if (typeof text !== "string") return undefined;
  const m = NUM.exec(text.trim().replace(/(\d),(?=\d{3}(?!\d))/g, "$1"));
  if (!m) return undefined;
  const n = Number(m[1]);
  const u = m[2]!.toLowerCase();
  if (u === "" || u === "b" || u === "byte" || u === "bytes") return Math.round(n);

  let power = -1;
  let binary = !!options.binary;
  const short = /^([kmgtpezy])(i?)b?$/.exec(u);
  if (short) {
    power = "_kmgtpezy".indexOf(short[1]!);
    if (short[2]) binary = true;
  } else {
    const word = /^([a-z]+?)bytes?$/.exec(u);
    if (word) {
      const si = SI_WORDS.indexOf(word[1]!);
      const iec = IEC_WORDS.indexOf(word[1]!);
      if (si > 0) power = si;
      else if (iec > 0) {
        power = iec;
        binary = true;
      }
    }
  }
  if (power < 1) return undefined;
  return Math.round(n * (binary ? 1024 : 1000) ** power);
}
