import Link from "next/link";
import { BrandMark } from "@/components/atoms";
import { getT } from "@/modules/i18n/server";
import type { Key } from "@/modules/i18n";

type FooterLink = { href: string; label: Key };

/** Footer for the landing and the product shell: product sections, the systems
 * Soren connects, legal pages and the demo contact form. */
export async function SiteFooter({ locale }: { locale: string }) {
  const t = await getT(locale);
  const home = `/${locale}`;
  const columns: { title: Key; links: FooterLink[] }[] = [
    {
      title: "site.landing.footerProduct",
      links: [
        { href: `${home}#how`, label: "site.landing.navHow" },
        { href: `${home}#detect`, label: "site.landing.navDetect" },
        { href: `${home}#evidence`, label: "site.landing.navEvidence" },
        { href: `${home}#security`, label: "site.landing.navSecurity" },
      ],
    },
    {
      title: "site.landing.footerConnect",
      links: [
        { href: `${home}#connects`, label: "site.landing.srcSalesforce" },
        { href: `${home}#connects`, label: "site.landing.srcGcp" },
        { href: `${home}#connects`, label: "site.landing.outJira" },
        { href: `${home}#connects`, label: "site.landing.outTeams" },
      ],
    },
    {
      title: "site.landing.footerLegal",
      links: [
        { href: `${home}/privacy`, label: "site.landing.legalPrivacy" },
        { href: `${home}/subprocessors`, label: "site.landing.legalSub" },
        { href: `${home}/terms`, label: "site.landing.legalTerms" },
        { href: `${home}#demo`, label: "site.landing.legalContact" },
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-background py-12 pb-7 text-[12px] text-muted-foreground">
      <div className="shell">
        <div className="grid grid-cols-2 gap-7 sm:grid-cols-3 lg:grid-cols-[minmax(0,1.8fr)_repeat(3,minmax(0,1fr))] lg:gap-9">
          <div className="col-span-2 grid content-start gap-3 sm:col-span-3 lg:col-span-1">
            <Link href={home} aria-label={t("site.nav.home")} className="flex w-fit items-center gap-2.5 text-[17px] font-semibold tracking-tight text-foreground">
              <BrandMark className="size-7" />
              <span>Soren</span>
            </Link>
            <p className="max-w-[32ch] text-[13px]">{t("site.footer.tagline")}</p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={t(column.title)} className="grid content-start gap-2">
              <h3 className="mb-1 text-[12px] font-semibold tracking-[0.07em] text-muted-foreground uppercase">{t(column.title)}</h3>
              {column.links.map((link) => (
                <Link key={`${link.href}-${link.label}`} href={link.href} className="w-fit text-[13.5px] text-muted-foreground transition-colors hover:text-foreground">
                  {t(link.label)}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-[12px]">
          <span>{t("site.footer.rights", { year: new Date().getFullYear() })}</span>
        </div>
      </div>
    </footer>
  );
}
