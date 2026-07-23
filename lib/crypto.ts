import 'server-only';
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto';

/**
 * -----------------------------------------------------------------------------
 * SECRET ENCRYPTION AT REST (AES-256-GCM)
 * -----------------------------------------------------------------------------
 * Per-tenant WhatsApp tokens (access token, app secret) are encrypted before
 * they touch the database and decrypted only when the webhook/sender needs them.
 * The key is derived from TENANT_SECRET via scrypt. Ciphertext format:
 *   v1:<iv b64>:<authTag b64>:<ciphertext b64>
 * -----------------------------------------------------------------------------
 */

const SALT = 'car-rental-tenant-secret-v1';

function getKey(): Buffer {
  const secret = process.env.TENANT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      'TENANT_SECRET env var is missing or too short (set a long random string).',
    );
  }
  return scryptSync(secret, SALT, 32);
}

/** Encrypt a plaintext secret for storage. */
export function encryptSecret(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', getKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
}

/** Decrypt a stored secret. Throws if TENANT_SECRET is wrong or data is corrupt. */
export function decryptSecret(payload: string): string {
  const [version, ivB64, tagB64, dataB64] = payload.split(':');
  if (version !== 'v1' || !ivB64 || !tagB64 || !dataB64) {
    throw new Error('Malformed ciphertext.');
  }
  const decipher = createDecipheriv('aes-256-gcm', getKey(), Buffer.from(ivB64, 'base64'));
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]).toString('utf8');
}

/** Decrypt, returning null instead of throwing (missing/invalid → null). */
export function tryDecryptSecret(payload: string | null | undefined): string | null {
  if (!payload) return null;
  try {
    return decryptSecret(payload);
  } catch {
    return null;
  }
}

/** True if TENANT_SECRET is configured (so secrets can be stored). */
export function canEncryptSecrets(): boolean {
  const secret = process.env.TENANT_SECRET;
  return Boolean(secret && secret.length >= 16);
}
