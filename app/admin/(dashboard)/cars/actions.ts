'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { getDefaultAgencyId } from '@/lib/tenant';
import { carSchema, zodErrors, type CarInput } from '@/lib/validation';

/** Shared shape returned to the car form for error display. */
export interface CarFormState {
  errors?: Record<string, string>;
  message?: string;
}

/** Bust caches for the public site (all locales) and the admin list. */
function revalidateEverywhere() {
  revalidatePath('/', 'layout'); // public pages (/en, /fr, /ar, cars, sitemap…)
  revalidatePath('/admin');
  revalidatePath('/admin/cars');
}

/** Parse the car form's FormData into a typed, validated CarInput. */
function parseCarForm(formData: FormData):
  | { ok: true; data: CarInput }
  | { ok: false; errors: Record<string, string> } {
  const splitLines = (value: FormDataEntryValue | null): string[] =>
    String(value ?? '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

  let images: unknown = [];
  try {
    images = JSON.parse(String(formData.get('images') ?? '[]'));
  } catch {
    return { ok: false, errors: { images: 'Invalid image data' } };
  }

  const raw = {
    name: formData.get('name'),
    brand: formData.get('brand'),
    slug: formData.get('slug'),
    category: formData.get('category'),
    transmission: formData.get('transmission'),
    fuel: formData.get('fuel'),
    seats: formData.get('seats'),
    doors: formData.get('doors'),
    luggage: formData.get('luggage'),
    year: formData.get('year'),
    ac: formData.get('ac') === 'on',
    pricePerDay: formData.get('pricePerDay'),
    priceDays1to3: formData.get('priceDays1to3'),
    priceDays4to7: formData.get('priceDays4to7'),
    priceDays8plus: formData.get('priceDays8plus'),
    featured: formData.get('featured') === 'on',
    available: formData.get('available') === 'on',
    descriptionEn: formData.get('descriptionEn'),
    descriptionFr: formData.get('descriptionFr'),
    descriptionAr: formData.get('descriptionAr'),
    highlightsEn: splitLines(formData.get('highlightsEn')),
    highlightsFr: splitLines(formData.get('highlightsFr')),
    highlightsAr: splitLines(formData.get('highlightsAr')),
    images,
  };

  const parsed = carSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, errors: zodErrors(parsed.error) };
  return { ok: true, data: parsed.data };
}

/** Map validated input to the Car table's scalar columns. */
function toCarColumns(data: CarInput) {
  return {
    name: data.name,
    brand: data.brand,
    slug: data.slug,
    category: data.category,
    transmission: data.transmission,
    fuel: data.fuel,
    seats: data.seats,
    doors: data.doors,
    luggage: data.luggage,
    year: data.year,
    ac: data.ac,
    pricePerDay: data.pricePerDay,
    priceDays1to3: data.priceDays1to3,
    priceDays4to7: data.priceDays4to7,
    priceDays8plus: data.priceDays8plus,
    featured: data.featured,
    available: data.available,
    descriptionEn: data.descriptionEn,
    descriptionFr: data.descriptionFr,
    descriptionAr: data.descriptionAr,
    highlightsEn: JSON.stringify(data.highlightsEn),
    highlightsFr: JSON.stringify(data.highlightsFr),
    highlightsAr: JSON.stringify(data.highlightsAr),
  };
}

function isUniqueViolation(e: unknown): boolean {
  return (
    e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002'
  );
}

/* --------------------------------- CREATE -------------------------------- */

export async function createCarAction(
  _prev: CarFormState,
  formData: FormData,
): Promise<CarFormState> {
  await requireAdmin();

  const parsed = parseCarForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  // Phase 1: default agency. Phase 2 derives agencyId from the session.
  const agencyId = await getDefaultAgencyId();

  try {
    await prisma.car.create({
      data: {
        agencyId,
        ...toCarColumns(parsed.data),
        images: {
          create: parsed.data.images.map((img, i) => ({ ...img, order: i })),
        },
      },
    });
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { errors: { slug: 'This slug is already used by another car.' } };
    }
    throw e;
  }

  revalidateEverywhere();
  redirect('/admin/cars');
}

/* --------------------------------- UPDATE -------------------------------- */

export async function updateCarAction(
  carId: string,
  _prev: CarFormState,
  formData: FormData,
): Promise<CarFormState> {
  await requireAdmin();

  const parsed = parseCarForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  try {
    await prisma.$transaction([
      prisma.carImage.deleteMany({ where: { carId } }),
      prisma.car.update({
        where: { id: carId },
        data: {
          ...toCarColumns(parsed.data),
          images: {
            create: parsed.data.images.map((img, i) => ({ ...img, order: i })),
          },
        },
      }),
    ]);
  } catch (e) {
    if (isUniqueViolation(e)) {
      return { errors: { slug: 'This slug is already used by another car.' } };
    }
    throw e;
  }

  revalidateEverywhere();
  redirect('/admin/cars');
}

/* --------------------------------- DELETE -------------------------------- */

export async function deleteCarAction(carId: string): Promise<void> {
  await requireAdmin();
  await prisma.car.delete({ where: { id: carId } });
  revalidateEverywhere();
}

/* ------------------------------ QUICK TOGGLES ----------------------------- */

export async function toggleAvailableAction(carId: string): Promise<void> {
  await requireAdmin();
  const car = await prisma.car.findUnique({ where: { id: carId } });
  if (!car) return;
  await prisma.car.update({
    where: { id: carId },
    data: { available: !car.available },
  });
  revalidateEverywhere();
}

export async function toggleFeaturedAction(carId: string): Promise<void> {
  await requireAdmin();
  const car = await prisma.car.findUnique({ where: { id: carId } });
  if (!car) return;
  await prisma.car.update({
    where: { id: carId },
    data: { featured: !car.featured },
  });
  revalidateEverywhere();
}
