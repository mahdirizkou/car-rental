import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import {
  SESSION_COOKIE,
  createSessionToken,
  verifySessionToken,
  type SessionPayload,
} from '@/lib/auth-edge';

/**
 * -----------------------------------------------------------------------------
 * AUTH (server helpers) — v3 multi-tenant
 * -----------------------------------------------------------------------------
 * Users authenticate with email + password (bcrypt, see lib/password.ts). The
 * session is a signed httpOnly cookie (lib/auth-edge.ts) carrying userId,
 * agencyId, and role. EVERY server action / API route calls one of the
 * require* guards below first, and derives the tenant `agencyId` from the
 * returned session — never from client input.
 * -----------------------------------------------------------------------------
 */

/** A session guaranteed to belong to an agency (OWNER or STAFF). */
export interface AgencySession {
  userId: string;
  agencyId: string;
  role: 'OWNER' | 'STAFF';
}

/** Create the session cookie after a successful login/signup. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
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

/** The current session payload, or null. */
export async function getSession(): Promise<SessionPayload | null> {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/**
 * Guard for agency users (OWNER or STAFF). Redirects unauthenticated visitors
 * to /login and superadmins to /platform. Returns a session whose `agencyId` is
 * guaranteed non-null — use it to scope every tenant query.
 */
export async function requireUser(): Promise<AgencySession> {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.role === 'SUPERADMIN' || !session.agencyId) redirect('/platform');
  return {
    userId: session.userId,
    agencyId: session.agencyId,
    role: session.role,
  };
}

/** Guard for the agency OWNER only (owner-level actions: billing, team, settings). */
export async function requireOwner(): Promise<AgencySession> {
  const session = await requireUser();
  if (session.role !== 'OWNER') redirect('/dashboard');
  return session;
}

/** Guard for platform SUPERADMIN only. */
export async function requireSuperadmin(): Promise<{ userId: string }> {
  const session = await getSession();
  if (!session) redirect('/login');
  if (session.role !== 'SUPERADMIN') redirect('/dashboard');
  return { userId: session.userId };
}
