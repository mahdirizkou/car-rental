/**
 * =============================================================================
 * V3 BACKFILL — assign all pre-existing v2 data to a single "default" agency
 * =============================================================================
 * Run AFTER the additive migration `add_agency_user_tenancy` (which adds the
 * nullable `agencyId` columns) and BEFORE the tightening migration that makes
 * `agencyId` required. Idempotent: safe to re-run.
 *
 *   npx tsx prisma/backfill-v3.ts
 *
 * It creates one Agency (slug `default`) seeded from data/config.ts siteConfig,
 * then stamps every Car / Booking / Conversation / Lead that still has a null
 * agencyId. Existing WhatsApp env config is copied onto the default agency so
 * the receptionist keeps working after Phase 5.
 * =============================================================================
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { siteConfig } from '../data/config';

const prisma = new PrismaClient();

const DEFAULT_SLUG = 'default';

async function main() {
  const agency = await prisma.agency.upsert({
    where: { slug: DEFAULT_SLUG },
    update: {},
    create: {
      slug: DEFAULT_SLUG,
      name: siteConfig.brand,
      email: siteConfig.email,
      phone: siteConfig.phone,
      city: siteConfig.city,
      country: siteConfig.country,
      defaultCurrency: siteConfig.currency,
      defaultLocale: 'en',
      // Carry the existing global WhatsApp config onto the default agency so the
      // receptionist keeps routing after Phase 5 wires per-tenant lookups.
      whatsappPhoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || null,
      whatsappAccessToken: process.env.WHATSAPP_ACCESS_TOKEN || null,
      whatsappAppSecret: process.env.WHATSAPP_APP_SECRET || null,
      whatsappVerifyToken: process.env.WHATSAPP_VERIFY_TOKEN || null,
      whatsappEnabled: Boolean(
        process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID,
      ),
    },
  });

  console.log(`Default agency: ${agency.name} (${agency.id})`);

  // Migrate the v2 env admin into a real OWNER user for the default agency, so
  // existing installs keep a working login. Uses ADMIN_EMAIL / ADMIN_PASSWORD if
  // set; otherwise skip (new agencies are created via the signup flow).
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (adminEmail && adminPassword) {
    const existing = await prisma.user.findUnique({ where: { email: adminEmail } });
    if (!existing) {
      const user = await prisma.user.create({
        data: {
          email: adminEmail,
          hashedPassword: await bcrypt.hash(adminPassword, 12),
          role: 'OWNER',
          agencyId: agency.id,
        },
      });
      await prisma.agency.update({
        where: { id: agency.id },
        data: { ownerUserId: user.id },
      });
      console.log(`Owner user created: ${adminEmail}`);
    } else {
      console.log(`Owner user already exists: ${adminEmail}`);
    }
  } else {
    console.log('No ADMIN_EMAIL/ADMIN_PASSWORD set — skipping owner creation.');
  }

  // Raw SQL on purpose: this runs against the INTERIM schema (after the additive
  // `add_agency_user_tenancy` migration, before `tenant_scope_constraints` makes
  // agencyId NOT NULL), so `agencyId` is still nullable in the DB even though the
  // generated Prisma client types it as required. Stamp every unassigned row onto
  // the default agency. Idempotent: re-running matches nothing once stamped.
  const [cars, bookings, convos, leads] = await Promise.all([
    prisma.$executeRaw`UPDATE "Car" SET "agencyId" = ${agency.id} WHERE "agencyId" IS NULL`,
    prisma.$executeRaw`UPDATE "Booking" SET "agencyId" = ${agency.id} WHERE "agencyId" IS NULL`,
    prisma.$executeRaw`UPDATE "Conversation" SET "agencyId" = ${agency.id} WHERE "agencyId" IS NULL`,
    prisma.$executeRaw`UPDATE "Lead" SET "agencyId" = ${agency.id} WHERE "agencyId" IS NULL`,
  ]);

  console.log(
    `Stamped → cars: ${cars}, bookings: ${bookings}, ` +
      `conversations: ${convos}, leads: ${leads}`,
  );
  console.log('Backfill complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
