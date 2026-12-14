"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, XIcon } from "lucide-react";
import { useT } from "@/modules/i18n";

export interface SiteNavLink {
  href: string;
  label: string;
  primary?: boolean;
}

/** Below 860px the landing shortcuts collapse into one menu, with the two
 * account actions at the bottom. Fecha ao escolher um destino. */
export function SiteMenu({ links, actions }: { links: SiteNavLink[]; actions: SiteNavLink[] }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const item = "block rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <div className="min-[861px]:hidden">
      <button
        type="button"
        aria-label={t(open ? "site.nav.closeMenu" : "site.nav.openMenu")}
        aria-expanded={open}
        aria-controls="landing-mobile-nav"
        onClick={() => setOpen((value) => !value)}
        className="grid size-9 place-items-center rounded-md border border-border bg-background text-foreground transition-colors hover:bg-secondary"
      >
        {open ? <XIcon className="size-4" /> : <MenuIcon className="size-4" />}
      </button>
      {open && (
        <div id="landing-mobile-nav" className="absolute inset-x-0 top-full border-b border-border bg-background shadow-lg">
          <div className="shell grid gap-0.5 py-3">
            <nav aria-label={t("site.nav.label")} className="grid gap-0.5">
              {links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={item}>{link.label}</Link>)}
            </nav>
            <div className="mt-2 flex gap-2 border-t border-border px-3 pt-3">
              {actions.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={link.primary
                    ? "inline-flex h-9 flex-1 items-center justify-center rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground"
                    : "inline-flex h-9 flex-1 items-center justify-center rounded-md border border-border px-3 text-sm font-medium"}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
