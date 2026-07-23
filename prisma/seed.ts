/**
 * =============================================================================
 * DATABASE SEED
 * =============================================================================
 * Imports every car from data/cars.ts (the original static fleet file, kept as
 * the seed source) into the database. Safe to re-run: cars are upserted by
 * slug, so existing rows are updated rather than duplicated.
 *
 * Run with:  npm run db:seed
 * =============================================================================
 */
import { PrismaClient } from '@prisma/client';
import { cars } from '../data/cars';
import { siteConfig } from '../data/config';

const prisma = new PrismaClient();

async function main() {
  // v3: every car belongs to an agency. Seed into the "default" agency (the same
  // one the v3 backfill creates), so a fresh database is immediately usable.
  const agency = await prisma.agency.upsert({
    where: { slug: 'default' },
    update: {},
    create: {
      slug: 'default',
      name: siteConfig.brand,
      email: siteConfig.email,
      phone: siteConfig.phone,
      city: siteConfig.city,
      country: siteConfig.country,
      defaultCurrency: siteConfig.currency,
      defaultLocale: 'en',
    },
  });

  console.log(`Seeding ${cars.length} cars into agency "${agency.slug}"…`);

  for (const car of cars) {
    const data = {
      agencyId: agency.id,
      slug: car.slug,
      name: car.name,
      brand: car.brand,
      category: car.category,
      pricePerDay: car.pricePerDay,
      priceDays1to3: car.tieredPricing.days1to3,
      priceDays4to7: car.tieredPricing.days4to7,
      priceDays8plus: car.tieredPricing.days8plus,
      transmission: car.transmission,
      fuel: car.fuel,
      seats: car.seats,
      doors: car.doors,
      luggage: car.luggage,
      ac: car.ac,
      year: car.year,
      featured: car.featured,
      available: car.available,
      descriptionEn: car.description.en,
      descriptionFr: car.description.fr,
      descriptionAr: car.description.ar,
      highlightsEn: JSON.stringify(car.highlights.en),
      highlightsFr: JSON.stringify(car.highlights.fr),
      highlightsAr: JSON.stringify(car.highlights.ar),
    };

    const created = await prisma.car.upsert({
      where: { agencyId_slug: { agencyId: agency.id, slug: car.slug } },
      create: data,
      update: data,
    });

    // Replace images (idempotent re-seed).
    await prisma.carImage.deleteMany({ where: { carId: created.id } });
    await prisma.carImage.createMany({
      data: car.images.map((img, i) => ({
        carId: created.id,
        src: img.src,
        altEn: img.alt.en,
        altFr: img.alt.fr,
        altAr: img.alt.ar,
        order: i,
      })),
    });

    console.log(`  ✓ ${car.name}`);
  }

  console.log('Seed complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
