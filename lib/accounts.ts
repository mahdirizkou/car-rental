import 'server-only';
import { randomBytes } from 'crypto';
import { prisma } from '@/lib/db';

/**
 * -----------------------------------------------------------------------------
 * ACCOUNT HELPERS
 * -----------------------------------------------------------------------------
 * Shared logic for the auth flows: URL-safe token generation, agency-slug
 * derivation (unique + reserved-word safe), and the app's base URL for links.
 * -----------------------------------------------------------------------------
 */

/** Reserved slugs that must never collide with app routes. */
const RESERVED_SLUGS = new Set([
  'default',
  'dashboard',
  'login',
  'signup',
  'logout',
  'forgot-password',
  'reset-password',
  'invite',
  'platform',
  'api',
  'admin',
  'en',
  'fr',
  'ar',
  '_next',
  // Marketing routes under /{locale}/* that a slug must never shadow.
  'cars',
  'about',
  'services',
  'contact',
  'faq',
  'blog',
  'terms',
  'privacy',
  // v3 Phase 8: SaaS product site + the demo agency segment.
  'demo',
  'pricing',
  'features',
  'product',
  'docs',
  'legal',
  'status',
  'support',
  'help',
]);

/** A URL-safe random token (for password resets and invites). */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString('base64url');
}

/** Base URL for links in emails (falls back to localhost in dev). */
export function appUrl(): string {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, '') ||
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ||
    'http://localhost:3000'
  );
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // strip accents
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/**
 * Derive a unique agency slug from a name. Falls back to a random suffix on
 * collision or when the base is reserved/empty.
 */
export async function uniqueAgencySlug(name: string): Promise<string> {
  const base = slugify(name) || 'agency';
  let candidate = RESERVED_SLUGS.has(base) ? `${base}-agency` : base;

  for (let i = 0; i < 20; i++) {
    const existing = await prisma.agency.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    if (!existing && !RESERVED_SLUGS.has(candidate)) return candidate;
    candidate = `${base}-${randomBytes(3).toString('hex')}`;
  }
  // Extremely unlikely; guarantee uniqueness with a long suffix.
  return `${base}-${randomToken(6)}`;
}
