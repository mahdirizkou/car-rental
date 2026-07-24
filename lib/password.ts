import 'server-only';
import bcrypt from 'bcryptjs';

/**
 * -----------------------------------------------------------------------------
 * PASSWORD HASHING (bcrypt)
 * -----------------------------------------------------------------------------
 * User passwords are stored as bcrypt hashes (User.hashedPassword). Never store
 * or log a plaintext password. Used by the signup / login / reset flows.
 * -----------------------------------------------------------------------------
 */

const SALT_ROUNDS = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifyPassword(
  plain: string,
  hashed: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(plain, hashed);
  } catch {
    return false;
  }
}
