import { isNum, relativeFormat, type Locale } from "./intl.js";

export interface AgoOptions {
  /** The time to compare with. Default: now. Pass the same value on the server and the client to avoid hydration mismatches. */
  now?: Date | number | string;
  /** "auto": "yesterday", "now", "next week". "always": "1 day ago", "5 seconds ago". Default: "auto". */
  numeric?: "auto" | "always";
  /** "long": "3 minutes ago". "short": "3 min. ago". "narrow" is shorter in some languages. Default: "long". */
  style?: "long" | "short" | "narrow";
  /** Default: "en". */
  locale?: Locale;
}

const toTime = (v: Date | number | string | undefined): number =>
  v instanceof Date ? v.getTime() : typeof v === "number" ? v : typeof v === "string" ? Date.parse(v) : NaN;

const MIN = 60;
const HOUR = 3600;
const DAY = 86_400;
const WEEK = 7 * DAY;
const MONTH = 30.436875 * DAY;
const YEAR = 365.2425 * DAY;

/**
 * Relative time: "3 minutes ago", "in 2 days", "yesterday", "last month".
 * Accepts a Date, a timestamp in milliseconds or a date string. Returns "" for an invalid date.
 */
export function ago(date: Date | number | string, options: AgoOptions = {}): string {
  const t = toTime(date);
  const now = options.now === undefined ? Date.now() : toTime(options.now);
  if (!isNum(t) || !isNum(now)) return "";
  const diff = (t - now) / 1000;
  const abs = Math.abs(diff);
  const numeric = options.numeric ?? "auto";

  let value: number;
  let unit: Intl.RelativeTimeFormatUnit;
  if (abs < 45) [value, unit] = [numeric === "auto" ? 0 : diff, "second"];
  else if (abs < 45 * MIN) [value, unit] = [diff / MIN, "minute"];
  else if (abs < 22 * HOUR) [value, unit] = [diff / HOUR, "hour"];
  else if (abs < 7 * DAY) [value, unit] = [diff / DAY, "day"];
  else if (abs < 30 * DAY) [value, unit] = [diff / WEEK, "week"];
  else if (abs < 345 * DAY) [value, unit] = [diff / MONTH, "month"];
  else [value, unit] = [diff / YEAR, "year"];

  value = Math.round(value);
  if (Object.is(value, -0)) value = 0;
  return relativeFormat(options.locale, { numeric, style: options.style ?? "long" }).format(value, unit);
}
