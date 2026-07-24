import { SignJWT, jwtVerify } from 'jose';

/**
 * -----------------------------------------------------------------------------
 * SESSION TOKENS (edge-safe)
 * -----------------------------------------------------------------------------
 * Signed JWT stored in an httpOnly cookie. This module uses only `jose`, which
 * runs in the Edge runtime, so the middleware can verify sessions too.
 * Server-only helpers (reading/writing the cookie, DB lookups) live in
 * lib/auth.ts.
 *
 * v3: the session identifies a USER within an AGENCY (multi-tenant), replacing
 * v2's single env-var admin. The payload carries `userId`, `agencyId` (null for
 * SUPERADMIN), and `role`. agencyId here is only a convenience for routing/UI —
 * every tenant query still derives and trusts agencyId server-side.
 * -----------------------------------------------------------------------------
 */

export const SESSION_COOKIE = 'session';
const SESSION_DURATION = '7d';

export type UserRole = 'OWNER' | 'STAFF' | 'SUPERADMIN';

export interface SessionPayload {
  userId: string;
  agencyId: string | null;
  role: UserRole;
}

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      'AUTH_SECRET env var is missing or too short (set a long random string).',
    );
  }
  return new TextEncoder().encode(secret);
}

const ROLES: readonly UserRole[] = ['OWNER', 'STAFF', 'SUPERADMIN'];
const isRole = (v: unknown): v is UserRole =>
  typeof v === 'string' && (ROLES as readonly string[]).includes(v);

/** Create a signed session token for a user. */
export async function createSessionToken(
  payload: SessionPayload,
): Promise<string> {
  return new SignJWT({
    userId: payload.userId,
    agencyId: payload.agencyId,
    role: payload.role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(SESSION_DURATION)
    .sign(getSecret());
}

/** Verify a session token. Returns the payload, or null if invalid/expired. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (typeof payload.userId !== 'string' || !isRole(payload.role)) return null;
    const agencyId =
      typeof payload.agencyId === 'string' ? payload.agencyId : null;
    // Non-superadmins must belong to an agency.
    if (payload.role !== 'SUPERADMIN' && !agencyId) return null;
    return { userId: payload.userId, agencyId, role: payload.role };
  } catch {
    return null;
  }
}
