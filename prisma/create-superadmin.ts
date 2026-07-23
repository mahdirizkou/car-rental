/**
 * =============================================================================
 * CREATE / UPDATE A PLATFORM SUPERADMIN
 * =============================================================================
 * SUPERADMIN users have no agency (agencyId = null) and access the platform
 * console at /platform. Run with credentials from env:
 *
 *   SUPERADMIN_EMAIL=you@platform.com SUPERADMIN_PASSWORD=... npx tsx prisma/create-superadmin.ts
 *
 * Idempotent: re-running updates the password + role of an existing user.
 * =============================================================================
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPERADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD;
  if (!email || !password) {
    console.error('Set SUPERADMIN_EMAIL and SUPERADMIN_PASSWORD env vars.');
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const user = await prisma.user.upsert({
    where: { email },
    update: { hashedPassword, role: 'SUPERADMIN', agencyId: null },
    create: { email, hashedPassword, role: 'SUPERADMIN', agencyId: null },
  });
  console.log(`Superadmin ready: ${user.email} (${user.id})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
