import { isNum, listFormat, numberFormat, type Locale } from "./intl.js";

/** y = 365.25 days, mo = a twelfth of that, w = 7 days. */
export type DurationUnit = "y" | "mo" | "w" | "d" | "h" | "m" | "s" | "ms";

export interface DurationOptions {
  /** "short": "1h 30m". "long": "1 hour, 30 minutes" (localised). "clock": "1:30:00". Default: "short". */
  style?: "short" | "long" | "clock";
  /** How many units to show at most. Default: 2, so 5 400 500 ms is "1h 30m", not "1h 30m 0s 500ms". */
  largest?: number;
  /** Units that may be used. Default: ["d", "h", "m", "s", "ms"]. */
  units?: readonly DurationUnit[];
  /** Round the last unit shown (true) or cut it off (false). Default: true. */
  round?: boolean;
  /** Locale for the "long" style, e.g. "de" gives "1 Stunde, 30 Minuten". Default: "en". */
  locale?: Locale;
}

const SIZE: Record<DurationUnit, number> = { y: 31_557_600_000, mo: 2_629_800_000, w: 604_800_000, d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000, ms: 1 };
const ORDER: DurationUnit[] = ["y", "mo", "w", "d", "h", "m", "s", "ms"];
const INTL: Record<DurationUnit, string> = { y: "year", mo: "month", w: "week", d: "day", h: "hour", m: "minute", s: "second", ms: "millisecond" };
const DEFAULT_UNITS: DurationUnit[] = ["d", "h", "m", "s", "ms"];

/**
 * Format milliseconds for people: `duration(5_400_000)` → "1h 30m", `duration(90_000, { style: "long" })` → "1 minute, 30 seconds".
 * Returns "" for anything that isn't a finite number.
 */
export function duration(ms: number, options: DurationOptions = {}): string {
  if (!isNum(ms)) return "";
  const o = options;
  if (o.style === "clock") return clock(ms);

  const units = o.units && o.units.length ? ORDER.filter((u) => o.units!.includes(u)) : DEFAULT_UNITS;
  if (!units.length) return "";
  const largest = Math.max(1, Math.floor(o.largest ?? 2) || 1);
  const cut = o.round === false ? Math.floor : Math.round;

  const pick = (v: number) => {
    let i = units.findIndex((u) => v >= SIZE[u]);
    if (i < 0) i = units.length - 1;
    return units.slice(i, i + largest);
  };
  const abs = Math.abs(ms);
  let shown = pick(abs);
  let step = SIZE[shown[shown.length - 1]!];
  let total = cut(abs / step) * step;
  // Rounding can carry into a bigger unit (59.6 s → 1 m), which changes the units shown.
  const again = pick(total);
  if (again[0] !== shown[0]) {
    shown = again;
    step = SIZE[shown[shown.length - 1]!];
    total = cut(total / step) * step;
  }

  const parts: [DurationUnit, number][] = [];
  let rest = total;
  for (const u of shown) {
    const n = Math.floor(rest / SIZE[u]);
    rest -= n * SIZE[u];
    if (n) parts.push([u, n]);
  }
  if (!parts.length) parts.push([shown[shown.length - 1]!, 0]);
  const sign = ms < 0 && total > 0 ? "-" : "";

  if (o.style === "long") {
    const words = parts.map(([u, n]) => numberFormat(o.locale, { style: "unit", unit: INTL[u], unitDisplay: "long" }).format(n));
    return sign + listFormat(o.locale, { type: "unit", style: "long" }).format(words);
  }
  return sign + parts.map(([u, n]) => n + u).join(" ");
}

function clock(ms: number): string {
  const total = Math.round(Math.abs(ms) / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (ms < 0 && total ? "-" : "") + (h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`);
}

const ALIASES: Record<string, DurationUnit> = {};
for (const [unit, names] of Object.entries({
  ms: "ms msec msecs milli millis millisecond milliseconds",
  s: "s sec secs second seconds",
  m: "m min mins minute minutes",
  h: "h hr hrs hour hours",
  d: "d day days",
  w: "w wk wks week weeks",
  mo: "mo mos month months",
  y: "y yr yrs year years",
}))
  for (const n of names.split(" ")) ALIASES[n] = unit as DurationUnit;

const TOKEN = /\s*(?:,\s*)?(?:and\s+)?(\d+(?:\.\d*)?|\.\d+)\s*([a-z]*)/y;

/**
 * Parse "1h 30m", "90s", "2 days", "1.5 hours", "1 hour and 15 minutes" or "1:30:00" into milliseconds.
 * A plain number is milliseconds. Returns `undefined` when the text isn't a duration.
 */
export function parseDuration(text: string): number | undefined {
  if (typeof text !== "string") return undefined;
  let s = text.trim().toLowerCase();
  let sign = 1;
  if (s[0] === "-" || s[0] === "+") {
    if (s[0] === "-") sign = -1;
    s = s.slice(1).trim();
  }
  if (!s) return undefined;

  const c = /^(\d+):([0-5]?\d)(?::([0-5]?\d))?(\.\d+)?$/.exec(s);
  if (c) {
    const a = Number(c[1]);
    const b = Number(c[2]);
    const secs = c[3] === undefined ? a * 60 + b : a * 3600 + b * 60 + Number(c[3]);
    return sign * Math.round((secs + Number(c[4] ?? 0)) * 1000);
  }

  TOKEN.lastIndex = 0;
  let total = 0;
  let count = 0;
  let unitless = false;
  while (TOKEN.lastIndex < s.length) {
    const m = TOKEN.exec(s);
    if (!m) return undefined;
    const n = Number(m[1]);
    if (!m[2]) {
      unitless = true;
      total += n;
    } else {
      const u = ALIASES[m[2]];
      if (!u) return undefined;
      total += n * SIZE[u];
    }
    count++;
  }
  if (!count || (unitless && count > 1)) return undefined;
  return sign * Math.round(total);
}
