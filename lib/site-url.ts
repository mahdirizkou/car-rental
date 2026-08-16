/**
 * -----------------------------------------------------------------------------
 * CANONICAL SITE URL RESOLUTION (server-side)
 * -----------------------------------------------------------------------------
 * Canonical/OG URLs must point at the deployment the visitor is actually on.
 * Preview deployments don't have NEXT_PUBLIC_SITE_URL set, which previously left
 * canonicals pointing at a stale production/preview host. Resolution order:
 *
 *   1. NEXT_PUBLIC_SITE_URL      — explicit, wins everywhere (set this in prod)
 *   2. NEXT_PUBLIC_VERCEL_URL    — Vercel, available to both server and client
 *   3. VERCEL_URL                — Vercel, server-only (preview deployments)
 *   4. http://localhost:3000     — local dev fallback
 *
 * Used by server-only modules (SEO metadata, JSON-LD, sitemap). Client code
 * should not depend on this: on Vercel, VERCEL_URL is not exposed to the browser.
 * -----------------------------------------------------------------------------
 */

const stripTrailingSlash = (url: string) => url.replace(/\/$/, '');
const withProtocol = (host: string) =>
  host.startsWith('http') ? host : `https://${host}`;

export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return stripTrailingSlash(explicit);

  const vercelPublic = process.env.NEXT_PUBLIC_VERCEL_URL;
  if (vercelPublic) return stripTrailingSlash(withProtocol(vercelPublic));

  const vercel = process.env.VERCEL_URL;
  if (vercel) return stripTrailingSlash(withProtocol(vercel));

  return 'http://localhost:3000';
}
