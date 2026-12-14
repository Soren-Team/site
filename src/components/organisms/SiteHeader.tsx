import Link from "next/link";
import { BrandMark } from "@/components/atoms";
import { LanguageSelect } from "@/components/molecules";
import { currentViewer } from "@/modules/auth/viewer";
import { NAV } from "@/modules/landing/content";
import { getT } from "@/modules/i18n/server";
import { signOutAction } from "@/app/[locale]/actions";
import { NotificationBell } from "./notifications/NotificationBell";
import { SiteMenu } from "./SiteMenu";
import { ThemeToggle } from "./ThemeToggle";
import { UserMenu } from "./UserMenu";

const OUTLINE = "inline-flex h-9 items-center justify-center rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-secondary";
const PRIMARY = "inline-flex h-9 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90";
const NAV_LINK = "rounded-md px-2.5 py-1.5 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

/** The Soren header used on the landing and product pages: brand, the landing
 * sections when on the home page, and the account actions. */
export async function SiteHeader({ locale }: { locale: string }) {
  const t = await getT(locale);
  const viewer = await currentViewer();
  const home = `/${locale}`;
  const links = NAV.map((item) => ({ href: `${home}${item.href}`, label: t(item.label) }));
  const actions = viewer
    ? [{ href: `${home}/dashboard`, label: t("site.nav.dashboard") }]
    : [
        { href: `${home}/login`, label: t("site.nav.signIn") },
        { href: `${home}#demo`, label: t("site.landing.request"), primary: true },
      ];

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="shell flex min-h-[62px] items-center gap-4">
        <Link href={home} aria-label={t("site.nav.home")} className="flex shrink-0 items-center gap-2.5 text-[17px] font-semibold tracking-tight">
          <BrandMark className="size-8" />
          <span>Soren</span>
        </Link>
        <nav aria-label={t("site.nav.label")} className="mx-auto hidden items-center gap-0.5 min-[861px]:flex">
          {links.map((item) => <Link key={item.href} href={item.href} className={NAV_LINK}>{item.label}</Link>)}
        </nav>
        <div className="ms-auto flex shrink-0 items-center gap-1.5 min-[861px]:ms-0">
          {viewer && <NotificationBell />}
          {viewer ? (
            <UserMenu name={viewer.name} email={viewer.email} photo={viewer.photo} signOut={signOutAction.bind(null, locale)} />
          ) : (
            <>
              <Link href={actions[0].href} className={`${OUTLINE} max-[860px]:hidden`}>{actions[0].label}</Link>
              <Link href={actions[1].href} className={`${PRIMARY} max-[860px]:hidden`}>{actions[1].label}</Link>
            </>
          )}
          <LanguageSelect compact side="bottom" />
          <ThemeToggle />
          <SiteMenu links={links} actions={viewer ? actions : [
            { href: `${home}/login`, label: t("site.nav.signIn") },
            { href: `${home}#demo`, label: t("site.landing.request"), primary: true },
          ]} />
        </div>
      </div>
    </header>
  );
}
