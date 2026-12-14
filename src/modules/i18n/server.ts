import "server-only";
import { cache } from "react";
import { requireSupabaseEnv } from "@/modules/supabase/config";
import { en } from "./messages/en";
import { ptBR } from "./messages/pt-BR";
import { BUILT_IN, FALLBACK, render } from "./render";
import type { Key, Locale, LocaleOption, Messages, Params } from "./types";

/** How long content translations read from Supabase stay valid before being read again. */
const REVALIDATE = 300;
/** PostgREST returns at most 1000 rows per query (`max_rows`), so content
 * translations are read page by page. */
const PAGE = 1000;
const MAX_PAGES = 20;

async function rest<T>(path: string): Promise<T> {
  const { url, key } = requireSupabaseEnv();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    next: { revalidate: REVALIDATE, tags: ["translations"] },
  });
  if (!response.ok) throw new Error(`supabase ${path}: ${response.status}`);
  return response.json() as Promise<T>;
}

/** The languages the Soren site speaks: pt-BR and English, bundled in the
 * repository since the baseline dropped the `locales` table (#131). */
export const getLocales = cache(async (): Promise<LocaleOption[]> => BUILT_IN);

/** The messages of a language. English is the key source in `en.ts`, so it
 * returns an empty overlay; pt-BR returns the bundled dictionary. Missing
 * pt-BR keys fall back to English in `render`. */
export const getMessages = cache(async (locale: Locale): Promise<Messages> => (locale === "pt-BR" ? ptBR : {}));

/** As traduções de conteúdo que não moram no `en.ts` do site: as novidades
 * de cada versão (`whatsNew.item.*`, do app) e a documentação (`docs.*`). O
 * inglês vem junto do conteúdo, então só os outros idiomas descem. Sem rede,
 * vazio: vale o inglês. */
export const getContentTexts = cache(async (locale: Locale, prefix: "docs" | "whatsNew.item"): Promise<Record<string, string>> => {
  if (locale === FALLBACK) return {};
  const texts: Record<string, string> = {};
  try {
    for (let page = 0; page < MAX_PAGES; page++) {
      const rows = await rest<{ key: string; value: unknown }[]>(
        `translations?select=key,value&locale=eq.${encodeURIComponent(locale)}&key=like.${encodeURIComponent(`${prefix}.*`)}&order=key.asc&limit=${PAGE}&offset=${page * PAGE}`,
      );
      if (!rows.length) break;
      for (const row of rows) if (typeof row.value === "string") texts[row.key] = row.value;
    }
  } catch (error) {
    console.error("i18n content", locale, prefix, error);
  }
  return texts;
});

/** O texto no idioma da página, para componentes do servidor. */
export async function getT(locale: Locale) {
  const messages = await getMessages(locale);
  return (key: Key, params?: Params) => render(locale, messages, key, params);
}

/** O idioma existe na tabela? */
export async function knownLocale(locale: Locale) {
  const locales = await getLocales();
  return locales.find((option) => option.id === locale) ?? null;
}
