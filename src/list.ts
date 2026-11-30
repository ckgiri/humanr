import { listFormat, type Locale } from "./intl.js";

export interface ListOptions {
  /** "and": "a, b, and c". "or": "a, b, or c". "unit": "a, b, c". Default: "and". */
  type?: "and" | "or" | "unit";
  /** "long": "a, b, and c". "short" and "narrow" are shorter in some languages. Default: "long". */
  style?: "long" | "short" | "narrow";
  /** Show at most this many items, then "N more": "Ann, Ben, and 3 more". */
  limit?: number;
  /** Text for the hidden items. Default: (n) => `${n} more`. */
  more?: (hidden: number) => string;
  /** Default: "en" (with the serial comma); "en-GB" gives "a, b and c". */
  locale?: Locale;
}

const TYPES = { and: "conjunction", or: "disjunction", unit: "unit" } as const;

/** Join items as a sentence: `list(["Ann", "Ben", "Cat"])` → "Ann, Ben, and Cat". */
export function list(items: Iterable<unknown> | null | undefined, options: ListOptions = {}): string {
  let words = Array.from(items ?? [], (x) => String(x));
  const limit = options.limit === undefined ? Infinity : Math.max(1, Math.floor(options.limit) || 1);
  if (words.length > limit) {
    const hidden = words.length - limit;
    words = words.slice(0, limit);
    words.push(options.more ? options.more(hidden) : `${hidden} more`);
  }
  return listFormat(options.locale, { type: TYPES[options.type ?? "and"] ?? "conjunction", style: options.style ?? "long" }).format(words);
}
