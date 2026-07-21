import { prisma } from '@/lib/db';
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

/** Return every car (optionally only the available ones). */
export async function getAllCars(onlyAvailable = false): Promise<Car[]> {
  const rows = await prisma.car.findMany({
    where: onlyAvailable ? { available: true } : undefined,
    include: withImages,
    orderBy: { createdAt: 'asc' },
  });
  return rows.map(toCar);
}

/** Find a single car by its URL slug. Returns undefined if not found. */
export async function getCarBySlug(slug: string): Promise<Car | undefined> {
  const row = await prisma.car.findUnique({
    where: { slug },
    include: withImages,
  });
  return row ? toCar(row) : undefined;
}

/** Cars flagged as featured (for the homepage). */
export async function getFeaturedCars(): Promise<Car[]> {
  const rows = await prisma.car.findMany({
    where: { featured: true, available: true },
    include: withImages,
    orderBy: { createdAt: 'asc' },
  });
  return rows.map(toCar);
}

/** Cars in the same category, excluding the given slug (for "related cars"). */
export async function getRelatedCars(slug: string, limit = 3): Promise<Car[]> {
  const current = await prisma.car.findUnique({ where: { slug } });
  if (!current) return [];
  const rows = await prisma.car.findMany({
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

/** All distinct categories present in the fleet. */
export async function getCategories(): Promise<CarCategory[]> {
  const rows = await prisma.car.findMany({
    select: { category: true },
    distinct: ['category'],
  });
  return rows.map((r) => r.category as CarCategory);
}
