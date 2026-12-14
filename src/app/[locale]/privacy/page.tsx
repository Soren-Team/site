import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SitePage } from "@/components/organisms/SitePage";
import { CONSENT_VERSION } from "@/modules/landing/demo";
import { getT } from "@/modules/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/privacy">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return { title: `${t("site.landing.legalPrivacyTitle")} · Soren` };
}

/** Public privacy summary for the demo request form (#131). */
export default async function PrivacyPage({ params }: PageProps<"/[locale]/privacy">) {
  const { locale } = await params;
  const t = await getT(locale);
  const paragraphs: ReactNode[] = [
    <p key="1">{t("site.landing.legalPrivacyBody1")}</p>,
    <p key="2">{t("site.landing.legalPrivacyBody2")}</p>,
    <p key="3">{t("site.landing.legalPrivacyBody3")}</p>,
  ];
  return (
    <SitePage locale={locale}>
      <div className="shell max-w-3xl py-12">
        <p className="text-xs font-medium tracking-wider text-accent uppercase">{t("site.landing.footerLegal")}</p>
        <h1 className="mt-2 text-3xl font-semibold">{t("site.landing.legalPrivacyTitle")}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t("site.landing.legalPrivacyIntro")}</p>
        <div className="mt-6 grid max-w-[68ch] gap-4 text-sm leading-relaxed">{paragraphs}</div>
        <p className="mt-6 font-mono text-xs text-muted-foreground">{t("site.landing.legalPrivacyVersion", { version: CONSENT_VERSION })}</p>
      </div>
    </SitePage>
  );
}
