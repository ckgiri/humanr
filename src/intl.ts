/** Cached Intl formatters. Creating one is slow, so each locale + options pair is built once. A bad locale falls back to English instead of throwing. */

export type Locale = string | readonly string[];

const cache = new Map<string, unknown>();

function cached<T>(kind: string, locale: Locale | undefined, options: object, make: (locale: Locale) => T): T {
  const key = kind + JSON.stringify([locale, options]);
  let f = cache.get(key) as T | undefined;
  if (!f) {
    try {
      f = make(locale ?? "en");
    } catch {
      f = make("en");
    }
    if (cache.size > 500) cache.clear();
    cache.set(key, f);
  }
  return f;
}

export const numberFormat = (locale: Locale | undefined, o: Intl.NumberFormatOptions) =>
  cached("n", locale, o, (l) => new Intl.NumberFormat(l as string, o));

export const listFormat = (locale: Locale | undefined, o: Intl.ListFormatOptions) =>
  cached("l", locale, o, (l) => new Intl.ListFormat(l as string, o));

export const relativeFormat = (locale: Locale | undefined, o: Intl.RelativeTimeFormatOptions) =>
  cached("r", locale, o, (l) => new Intl.RelativeTimeFormat(l as string, o));

export const pluralRules = (locale: Locale | undefined, o: Intl.PluralRulesOptions) =>
  cached("p", locale, o, (l) => new Intl.PluralRules(l as string, o));

export const isNum = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
