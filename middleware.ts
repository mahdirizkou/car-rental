import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale, isLocale } from '@/i18n/config';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth-edge';

/**
 * Middleware with two responsibilities:
 *
 * 1. ADMIN GUARD — /admin/* routes are NOT locale-prefixed. Every admin page
 *    except /admin/login requires a valid session cookie (signed JWT verified
 *    with `jose`, which runs on the Edge runtime).
 *
 * 2. LOCALE ROUTING — every public page lives under /en, /fr or /ar. Requests
 *    without a locale are redirected based on the visitor's saved cookie or
 *    their browser's Accept-Language header.
 */

const COOKIE = 'NEXT_LOCALE';

function detectLocale(request: NextRequest): string {
  const cookie = request.cookies.get(COOKIE)?.value;
  if (cookie && isLocale(cookie)) return cookie;

  const accept = request.headers.get('accept-language');
  if (accept) {
    const preferred = accept
      .split(',')
      .map((part) => part.split(';')[0].trim().slice(0, 2).toLowerCase());
    for (const lang of preferred) {
      if (isLocale(lang)) return lang;
    }
  }

  return defaultLocale;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  /* ---------------------- 1. Admin routes (no locale) ---------------------- */
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const email = await verifySessionToken(token);

    if (pathname === '/admin/login') {
      // Already logged in? Go straight to the dashboard.
      if (email) {
        return NextResponse.redirect(new URL('/admin', request.url));
      }
      return NextResponse.next();
    }

    if (!email) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
    return NextResponse.next();
  }

  /* ------------------------- 2. Public locale routing ---------------------- */
  const hasLocale = locales.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  const response = NextResponse.redirect(url);
  response.cookies.set(COOKIE, locale, { maxAge: 60 * 60 * 24 * 365, path: '/' });
  return response;
}

export const config = {
  // Run on everything EXCEPT Next internals, API routes, metadata routes, and files.
  // (API routes do their own auth checks — see lib/auth.ts requireAdmin.)
  matcher: [
    '/((?!_next/|api/|.*\\..*|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image|icon.svg|favicon.ico).*)',
  ],
};
