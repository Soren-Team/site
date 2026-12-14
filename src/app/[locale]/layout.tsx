import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/500.css";
import "../globals.css";
import "../landing.css";
import type { Metadata, Viewport } from "next";
import { redirect } from "next/navigation";
import { Providers } from "@/components/Providers";
import { DEFAULT_LOCALE } from "@/modules/i18n/render";
import { getLocales, getMessages, getT } from "@/modules/i18n/server";
import { BRAND, themeColor } from "@/modules/theme/brand";
import { THEME_BOOT } from "@/modules/theme/boot";
import { SITE_URL } from "@/modules/site/url";

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  const locales = await getLocales();
  return {
    metadataBase: new URL(SITE_URL),
    title: t("site.meta.title"),
    description: t("site.meta.description"),
    openGraph: { title: t("site.meta.title"), description: t("site.meta.description"), siteName: BRAND.name, type: "website" },
    alternates: { canonical: `/${locale}`, languages: Object.fromEntries(locales.map((option) => [option.id, `/${option.id}`])) },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: themeColor.dark },
  ],
};

/** A raiz de toda página: o idioma vem do endereço (`/pt-BR/...`) e as
 * traduções dele são lidas aqui, no servidor, uma vez por página. */
export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  const locales = await getLocales();
  const option = locales.find((known) => known.id === locale);
  // Um idioma que a tabela não tem vai para o inglês. Sem a lista (Supabase
  // fora do ar) a página abre no idioma pedido, com o texto em inglês.
  if (!option && locales.length > 1) redirect(`/${DEFAULT_LOCALE}`);
  const messages = await getMessages(locale);

  return (
    <html lang={locale} dir={option?.rtl ? "rtl" : "ltr"} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT }} />
      </head>
      <body className="flex min-h-dvh flex-col">
        <Providers locale={locale} locales={locales} messages={messages}>{children}</Providers>
      </body>
    </html>
  );
}
