'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getEntitlements, carLimitReached } from '@/lib/entitlements';
import { carSchema, zodErrors, type CarInput } from '@/lib/validation';

/** Shared shape returned to the car form for error display. */
export interface CarFormState {
  errors?: Record<string, string>;
  message?: string;
}

/** Bust caches for the public site (all locales) and the dashboard list. */
function revalidateEverywhere() {
  revalidatePath('/', 'layout'); // public pages (/en, /fr, /ar, cars, sitemap…)
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/cars');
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
  const { agencyId } = await requireUser();

  const parsed = parseCarForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  // Entitlement gate: subscription must be active and under the fleet limit.
  const agency = await prisma.agency.findUniqueOrThrow({ where: { id: agencyId } });
  const ent = getEntitlements(agency);
  if (!ent.canWrite) {
    return { errors: { _form: 'Your subscription is inactive. Update billing to add cars.' } };
  }
  const carCount = await prisma.car.count({ where: { agencyId } });
  if (carLimitReached(ent.limits, carCount)) {
    return {
      errors: {
        _form: `Your ${ent.plan.name} plan allows ${ent.limits.maxCars} cars. Upgrade to add more.`,
      },
    };
  }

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
  redirect('/dashboard/cars');
}

/* --------------------------------- UPDATE -------------------------------- */

export async function updateCarAction(
  carId: string,
  _prev: CarFormState,
  formData: FormData,
): Promise<CarFormState> {
  const { agencyId } = await requireUser();

  const parsed = parseCarForm(formData);
  if (!parsed.ok) return { errors: parsed.errors };

  // Ownership: the car must belong to the caller's agency.
  const owned = await prisma.car.findFirst({
    where: { id: carId, agencyId },
    select: { id: true },
  });
  if (!owned) return { errors: { _form: 'Car not found.' } };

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
  redirect('/dashboard/cars');
}

/* --------------------------------- DELETE -------------------------------- */

export async function deleteCarAction(carId: string): Promise<void> {
  const { agencyId } = await requireUser();
  // deleteMany scopes by agencyId so one agency can't delete another's car.
  await prisma.car.deleteMany({ where: { id: carId, agencyId } });
  revalidateEverywhere();
}

/* ------------------------------ QUICK TOGGLES ----------------------------- */

export async function toggleAvailableAction(carId: string): Promise<void> {
  const { agencyId } = await requireUser();
  const car = await prisma.car.findFirst({ where: { id: carId, agencyId } });
  if (!car) return;
  await prisma.car.update({
    where: { id: carId },
    data: { available: !car.available },
  });
  revalidateEverywhere();
}

export async function toggleFeaturedAction(carId: string): Promise<void> {
  const { agencyId } = await requireUser();
  const car = await prisma.car.findFirst({ where: { id: carId, agencyId } });
  if (!car) return;
  await prisma.car.update({
    where: { id: carId },
    data: { featured: !car.featured },
  });
  revalidateEverywhere();
}
