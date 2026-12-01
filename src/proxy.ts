import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, isLocale } from "@/lib/i18n";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split("/")[1] ?? "";
  if (isLocale(first) || first === "admin" || first === "print") return;

  const prefersArabic = /^ar\b/i.test(request.headers.get("accept-language") ?? "");
  const locale = prefersArabic ? "ar" : defaultLocale;
  request.nextUrl.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // The proxy runs as a server function on every path it matches, so it only
  // matches paths it can act on. Paths that already start with a locale, or
  // with admin/print, return untouched above, so they are skipped here, and so
  // are uploaded photographs (/files/, see next.config.ts).
  matcher: [
    "/((?!_next|api|images|files/|brand|favicon.ico|icon|.*\\..*|(?:en|ar|admin|print)(?:/|$)).*)",
  ],
};
