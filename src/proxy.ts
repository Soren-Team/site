import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { BUILT_IN, LOCALE_COOKIE, looksLikeLocale, pickLocale } from "@/modules/i18n/render";

/** Every page lives under its language (`/pt-BR/admin`). A path without one
 * goes to the language saved in the cookie or the one the browser asks for.
 * Wrapped in NextAuth's `auth`, which renews the Supabase session on each
 * visit. The site speaks only pt-BR and English, bundled in the repository, so
 * there is no database lookup here. */
export default auth(async (request) => {
  const { pathname, search } = request.nextUrl;
  if (looksLikeLocale(pathname.split("/")[1])) return NextResponse.next();
  const locale = pickLocale(BUILT_IN.map((option) => option.id), request.cookies.get(LOCALE_COOKIE)?.value, request.headers.get("accept-language"));
  return NextResponse.redirect(new URL(`/${locale}${pathname === "/" ? "" : pathname}${search}`, request.url));
});

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
