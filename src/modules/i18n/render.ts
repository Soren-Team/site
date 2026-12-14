import { en } from "./messages/en";
import type { Key, Locale, LocaleOption, Message, Messages, Params, Text } from "./types";

/** When a key is missing, the English dictionary is the fallback. */
export const FALLBACK: Locale = "en";
/** The site speaks pt-BR and English, both bundled in the repository (#131). */
export const DEFAULT_LOCALE: Locale = "pt-BR";
export const BUILT_IN: LocaleOption[] = [
  { id: "pt-BR", name: "Português (Brasil)" }, // english-ok: locale display name
  { id: "en", name: "English" },
];
/** The cookie with the language chosen in the selector (the app keeps its own
 * in `localStorage`, which the server cannot read). */
export const LOCALE_COOKIE = "soren.locale";

/** The text in the requested language; missing keys fall back to English, and
 * a key English does not know is returned as is. */
export function render(locale: Locale, messages: Messages, key: Key, params?: Params): string {
  const message: Message | undefined = messages[key] ?? en[key];
  if (message === undefined) return key;
  const text = typeof message === "string"
    ? message
    : message[new Intl.PluralRules(locale).select(Number(params?.count ?? 0))] ?? message.other;
  return text.replace(/\{(\w+)\}/g, (mark, name: string) => (params && name in params ? String(params[name]) : mark));
}

export function isText(value: unknown): value is Text {
  return typeof value === "object" && value !== null && (value as Text).key !== undefined;
}

/** The language the visitor asks for (cookie, then `Accept-Language`) among the
 * two the site speaks: `pt-PT` falls back to `pt-BR`, and an unknown language
 * goes to the default, pt-BR. */
export function pickLocale(available: string[], saved: string | undefined, acceptLanguage: string | null): Locale {
  if (saved && available.includes(saved)) return saved;
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part) => {
      const [tag, ...rest] = part.trim().split(";");
      const q = rest.find((item) => item.trim().startsWith("q="));
      return { tag: tag.trim(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter((item) => item.tag && item.tag !== "*" && !Number.isNaN(item.q))
    .sort((a, b) => b.q - a.q);
  for (const { tag } of wanted) {
    const exact = available.find((id) => id.toLowerCase() === tag.toLowerCase());
    if (exact) return exact;
    const language = tag.split("-")[0].toLowerCase();
    const near = available.find((id) => id.split("-")[0].toLowerCase() === language);
    if (near) return near;
  }
  return available.includes(DEFAULT_LOCALE) ? DEFAULT_LOCALE : available[0] ?? DEFAULT_LOCALE;
}

/** Does the first path segment look like a language code (`pt-BR`, `ja`)? */
export const looksLikeLocale = (segment: string | undefined) => !!segment && /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/.test(segment);
