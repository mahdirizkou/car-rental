import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { timingSafeEqual } from 'crypto';
import {
  SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
} from '@/lib/auth-edge';

/**
 * -----------------------------------------------------------------------------
 * ADMIN AUTH (server helpers)
 * -----------------------------------------------------------------------------
 * Credentials come from env vars (ADMIN_EMAIL / ADMIN_PASSWORD). The session is
 * a signed httpOnly cookie (see lib/auth-edge.ts). EVERY server action and API
 * route that mutates data must call `requireAdmin()` first.
 * -----------------------------------------------------------------------------
 */

/** Constant-time string comparison to avoid timing attacks on login. */
function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Compare against self to keep timing constant, then fail.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/** Check submitted credentials against the env-configured admin account. */
export function checkCredentials(email: string, password: string): boolean {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminEmail || !adminPassword) return false;
  return safeEqual(email, adminEmail) && safeEqual(password, adminPassword);
}

/** Create the session cookie after a successful login. */
export async function createSession(email: string): Promise<void> {
  const token = await createSessionToken(email);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/** Remove the session cookie (logout). */
export function destroySession(): void {
  cookies().delete(SESSION_COOKIE);
}

/** The logged-in admin's email, or null. */
export async function getSession(): Promise<string | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/**
 * Guard for server components, server actions, and API routes.
 * Redirects to the login page when there is no valid session.
 */
export async function requireAdmin(): Promise<string> {
  const email = await getSession();
  if (!email) redirect('/admin/login');
  return email;
}
