import type { Metadata } from "next";
import { SitePage } from "@/components/organisms/SitePage";
import { getT } from "@/modules/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/terms">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return { title: `${t("site.landing.legalTermsTitle")} · Soren` };
}

/** Initial website terms for the landing and demo request (#131). */
export default async function TermsPage({ params }: PageProps<"/[locale]/terms">) {
  const { locale } = await params;
  const t = await getT(locale);
  return (
    <SitePage locale={locale}>
      <div className="shell max-w-3xl py-12">
        <p className="text-xs font-medium tracking-wider text-accent uppercase">{t("site.landing.footerLegal")}</p>
        <h1 className="mt-2 text-3xl font-semibold">{t("site.landing.legalTermsTitle")}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t("site.landing.legalTermsIntro")}</p>
        <div className="mt-6 grid max-w-[68ch] gap-4 text-sm leading-relaxed">
          <p>{t("site.landing.legalTermsBody1")}</p>
          <p>{t("site.landing.legalTermsBody2")}</p>
        </div>
      </div>
    </SitePage>
  );
}
