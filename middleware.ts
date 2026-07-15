import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale, isLocale } from '@/i18n/config';

/**
 * Locale routing middleware.
 *
 * Every page lives under a locale prefix (/en, /fr, /ar). When a visitor hits a
 * path with no locale (e.g. "/" or "/cars"), we detect their preferred language
 * from a saved cookie or the browser's Accept-Language header and redirect to
 * the matching localized URL.
 */

const COOKIE = 'NEXT_LOCALE';

function detectLocale(request: NextRequest): string {
  // 1. Explicit choice saved from the language switcher.
  const cookie = request.cookies.get(COOKIE)?.value;
  if (cookie && isLocale(cookie)) return cookie;

  // 2. Browser preference (Accept-Language).
  const accept = request.headers.get('accept-language');
  if (accept) {
    const preferred = accept
      .split(',')
      .map((part) => part.split(';')[0].trim().slice(0, 2).toLowerCase());
    for (const lang of preferred) {
      if (isLocale(lang)) return lang;
    }
  }

  // 3. Fallback.
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Does the path already start with a supported locale?
  const hasLocale = locales.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  );
  if (hasLocale) return NextResponse.next();

  // No locale prefix → redirect to the detected locale.
  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  const response = NextResponse.redirect(url);
  // Remember the choice for next time.
  response.cookies.set(COOKIE, locale, { maxAge: 60 * 60 * 24 * 365, path: '/' });
  return response;
}

export const config = {
  // Run on everything EXCEPT Next internals, metadata routes, and files.
  matcher: [
    '/((?!_next/|api/|.*\\..*|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image|icon.svg|favicon.ico).*)',
  ],
};
