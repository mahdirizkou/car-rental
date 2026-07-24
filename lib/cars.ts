import { prisma } from '@/lib/db';
import { tenantDb } from '@/lib/tenant';
import type { Car, CarCategory } from '@/types';
import type { Car as DbCar, CarImage as DbCarImage } from '@prisma/client';

/**
 * =============================================================================
 * CAR DATA ACCESS (database-backed)
 * =============================================================================
 * The public site used to import cars from data/cars.ts. It now reads them
 * from the database through these async functions, which return the SAME
 * `Car` shape as before — so components, SEO, and the WhatsApp booking flow
 * are unchanged. data/cars.ts remains only as the seed source.
 * =============================================================================
 */

type DbCarWithImages = DbCar & { images: DbCarImage[] };

/** Safely parse a JSON-encoded string array column. */
function parseList(json: string): string[] {
  try {
    const parsed = JSON.parse(json);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

/** Map a database row (with images) to the app-wide `Car` type. */
export function toCar(row: DbCarWithImages): Car {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    brand: row.brand,
    category: row.category as Car['category'],
    images: [...row.images]
      .sort((a, b) => a.order - b.order)
      .map((img) => ({
        src: img.src,
        alt: { en: img.altEn, fr: img.altFr, ar: img.altAr },
      })),
    pricePerDay: row.pricePerDay,
    tieredPricing: {
      days1to3: row.priceDays1to3,
      days4to7: row.priceDays4to7,
      days8plus: row.priceDays8plus,
    },
    transmission: row.transmission as Car['transmission'],
    fuel: row.fuel as Car['fuel'],
    seats: row.seats,
    doors: row.doors,
    luggage: row.luggage,
    ac: row.ac,
    year: row.year,
    featured: row.featured,
    available: row.available,
    description: {
      en: row.descriptionEn,
      fr: row.descriptionFr,
      ar: row.descriptionAr,
    },
    highlights: {
      en: parseList(row.highlightsEn),
      fr: parseList(row.highlightsFr),
      ar: parseList(row.highlightsAr),
    },
  };
}

const withImages = { images: true } as const;

// Every function is scoped to one agency (tenant isolation — V3_PLAN.md §4).
// `agencyId` is resolved server-side by the caller (session or resolved slug),
// never taken from client input.

/** Return every car in the agency (optionally only the available ones). */
export async function getAllCars(
  agencyId: string,
  onlyAvailable = false,
): Promise<Car[]> {
  const rows = await tenantDb(agencyId).car.findMany({
    where: onlyAvailable ? { available: true } : undefined,
    include: withImages,
    orderBy: { createdAt: 'asc' },
  });
  return rows.map(toCar);
}

/** Find a single car in the agency by its URL slug. undefined if not found. */
export async function getCarBySlug(
  agencyId: string,
  slug: string,
): Promise<Car | undefined> {
  const row = await prisma.car.findUnique({
    where: { agencyId_slug: { agencyId, slug } },
    include: withImages,
  });
  return row ? toCar(row) : undefined;
}

/** Cars flagged as featured in the agency (for the homepage). */
export async function getFeaturedCars(agencyId: string): Promise<Car[]> {
  const rows = await tenantDb(agencyId).car.findMany({
    where: { featured: true, available: true },
    include: withImages,
    orderBy: { createdAt: 'asc' },
  });
  return rows.map(toCar);
}

/** Cars in the same category, excluding the given slug (for "related cars"). */
export async function getRelatedCars(
  agencyId: string,
  slug: string,
  limit = 3,
): Promise<Car[]> {
  const current = await prisma.car.findUnique({
    where: { agencyId_slug: { agencyId, slug } },
  });
  if (!current) return [];
  const rows = await tenantDb(agencyId).car.findMany({
    where: {
      slug: { not: slug },
      category: current.category,
      available: true,
    },
    include: withImages,
    take: limit,
    orderBy: { createdAt: 'asc' },
  });
  return rows.map(toCar);
}

/** All distinct categories present in the agency's fleet. */
export async function getCategories(agencyId: string): Promise<CarCategory[]> {
  const rows = await tenantDb(agencyId).car.findMany({
    select: { category: true },
    distinct: ['category'],
  });
  return rows.map((r) => r.category as CarCategory);
}
