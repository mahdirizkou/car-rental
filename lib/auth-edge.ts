import { SignJWT, jwtVerify } from 'jose';

/**
 * -----------------------------------------------------------------------------
 * ADMIN SESSION TOKENS (edge-safe)
 * -----------------------------------------------------------------------------
 * Signed JWT stored in an httpOnly cookie. This module uses only `jose`, which
 * runs in the Edge runtime, so the middleware can verify sessions too.
 * Server-only helpers (reading/writing the cookie) live in lib/auth.ts.
 * -----------------------------------------------------------------------------
 */

export const SESSION_COOKIE = 'admin_session';
const SESSION_DURATION = '7d';

function getSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      'AUTH_SECRET env var is missing or too short (set a long random string).',
    );
  }
  return new TextEncoder().encode(secret);
}

/** Create a signed session token for the given admin email. */
export async function createSessionToken(email: string): Promise<string> {
  return new SignJWT({ email, role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(SESSION_DURATION)
    .sign(getSecret());
}

/** Verify a session token. Returns the admin email, or null if invalid/expired. */
export async function verifySessionToken(
  token: string | undefined,
): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.role !== 'admin' || typeof payload.email !== 'string') return null;
    return payload.email;
  } catch {
    return null;
  }
}
