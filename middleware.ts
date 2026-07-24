import { NextResponse, type NextRequest } from 'next/server';
import { locales, defaultLocale, isLocale } from '@/i18n/config';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth-edge';

/**
 * Middleware with three responsibilities:
 *
 * 1. LEGACY REDIRECT — the v2 admin lived at /admin; it now lives at /dashboard.
 *    Redirect old links.
 *
 * 2. APP ROUTES (no locale) — /dashboard/** and /platform/** require a valid
 *    session cookie (signed JWT verified with `jose`, which runs on the Edge).
 *    The auth pages (/login, /signup, /forgot-password, /reset-password,
 *    /invite/*) are public; logged-in users are bounced off /login and /signup.
 *
 * 3. LOCALE ROUTING — every public page lives under /en, /fr or /ar. Requests
 *    without a locale are redirected based on the visitor's cookie or their
 *    browser's Accept-Language header.
 */

const LOCALE_COOKIE = 'NEXT_LOCALE';

const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password'];

function detectLocale(request: NextRequest): string {
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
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

  /* ------------------- 1. Legacy /admin → /dashboard ---------------------- */
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  /* -------------------- 2. App routes (no locale) ------------------------- */
  const isDashboard =
    pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isPlatform =
    pathname === '/platform' || pathname.startsWith('/platform/');
  const isInvite = pathname === '/invite' || pathname.startsWith('/invite/');
  const isAuthPage = AUTH_PAGES.includes(pathname) || isInvite;

  if (isDashboard || isPlatform || isAuthPage) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = await verifySessionToken(token);

    // Protected areas require a session.
    if ((isDashboard || isPlatform) && !session) {
      const url = new URL('/login', request.url);
      return NextResponse.redirect(url);
    }

    // Logged-in users shouldn't see login/signup.
    if (session && (pathname === '/login' || pathname === '/signup')) {
      const dest = session.role === 'SUPERADMIN' ? '/platform' : '/dashboard';
      return NextResponse.redirect(new URL(dest, request.url));
    }

    return NextResponse.next();
  }

  /* ------------------------- 3. Public locale routing --------------------- */
  const hasLocale = locales.some(
    (loc) => pathname === `/${loc}` || pathname.startsWith(`/${loc}/`),
  );
  if (hasLocale) return NextResponse.next();

  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  const response = NextResponse.redirect(url);
  response.cookies.set(LOCALE_COOKIE, locale, {
    maxAge: 60 * 60 * 24 * 365,
    path: '/',
  });
  return response;
}

export const config = {
  // Run on everything EXCEPT Next internals, API routes, metadata routes, and files.
  // (API routes do their own auth checks — see lib/auth.ts require* guards.)
  matcher: [
    '/((?!_next/|api/|.*\\..*|sitemap.xml|robots.txt|manifest.webmanifest|opengraph-image|icon.svg|favicon.ico).*)',
  ],
};
