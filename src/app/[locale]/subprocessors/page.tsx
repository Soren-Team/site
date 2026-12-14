import type { Metadata } from "next";
import { SitePage } from "@/components/organisms/SitePage";
import { subprocessors } from "@/modules/doctor/privacy";
import { getT } from "@/modules/i18n/server";

export async function generateMetadata({ params }: PageProps<"/[locale]/subprocessors">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return { title: `${t("site.landing.legalSubTitle")} · Soren` };
}

/** Public list of the providers that process product data, from the privacy module. */
export default async function SubprocessorsPage({ params }: PageProps<"/[locale]/subprocessors">) {
  const { locale } = await params;
  const t = await getT(locale);
  return (
    <SitePage locale={locale}>
      <div className="shell max-w-3xl py-12">
        <p className="text-xs font-medium tracking-wider text-accent uppercase">{t("site.landing.footerLegal")}</p>
        <h1 className="mt-2 text-3xl font-semibold">{t("site.landing.legalSubTitle")}</h1>
        <p className="mt-3 text-base text-muted-foreground">{t("site.landing.legalSubIntro")}</p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {subprocessors("standard").map((item) => (
            <li key={item.name} className="grid gap-1 rounded-lg border border-border bg-card px-4 py-4">
              <span className="font-medium">{item.name}</span>
              <span className="text-sm text-muted-foreground">{t(item.purpose)}</span>
              <span className="text-sm">{t(item.region)}</span>
            </li>
          ))}
        </ul>
      </div>
    </SitePage>
  );
}
