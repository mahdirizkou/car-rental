/**
 * =============================================================================
 * TENANT ISOLATION TEST (Phase 3)
 * =============================================================================
 * Proves Agency A can never read or write Agency B's data through the shared
 * data layer (lib/tenant, lib/cars, lib/availability). Creates two throwaway
 * agencies against the real database, exercises the scoped helpers, asserts
 * isolation, then deletes both agencies (cascade) in a finally block.
 *
 * Run with:  npm run test:isolation
 * (Uses tsx with --conditions=react-server so the `server-only` guard in the lib
 * modules resolves to its no-op variant.)
 * =============================================================================
 */
import assert from 'node:assert/strict';
// Share the app's singleton Prisma client so the test and the lib functions use
// ONE pooled connection (the pooler URL sets connection_limit=1).
import { prisma } from '@/lib/db';
import { tenantDb } from '@/lib/tenant';
import { getAllCars, getCarBySlug } from '@/lib/cars';
import { findAvailableCars, isCarAvailable } from '@/lib/availability';
const SUF = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const SHARED_SLUG = `iso-shared-${SUF}`;

let passed = 0;
function ok(label: string) {
  passed++;
  console.log(`  ✓ ${label}`);
}

async function createAgency(tag: string) {
  return prisma.agency.create({
    data: { slug: `iso-${tag}-${SUF}`, name: `Iso ${tag} ${SUF}` },
  });
}

async function createCar(agencyId: string, slug: string, name: string) {
  return prisma.car.create({
    data: {
      agencyId,
      slug,
      name,
      brand: 'TestBrand',
      category: 'economy',
      pricePerDay: 300,
      priceDays1to3: 300,
      priceDays4to7: 280,
      priceDays8plus: 250,
      transmission: 'manual',
      fuel: 'petrol',
      seats: 5,
      doors: 5,
      luggage: 2,
      year: 2022,
      descriptionEn: 'Test car for isolation.',
      descriptionFr: 'Voiture de test.',
      descriptionAr: 'سيارة اختبار.',
    },
  });
}

async function main() {
  const [A, B] = await Promise.all([createAgency('a'), createAgency('b')]);

  // Same slug in both agencies — proves the unique is per-tenant, not global.
  const [aCar, bCar] = await Promise.all([
    createCar(A.id, SHARED_SLUG, 'A Car'),
    createCar(B.id, SHARED_SLUG, 'B Car'),
  ]);
  ok('both agencies can reuse the same car slug (tenant-scoped @@unique)');

  // Give B a booking + a lead so A has something it must NOT see.
  await prisma.booking.create({
    data: {
      agencyId: B.id,
      carId: bCar.id,
      customerName: 'B Customer',
      phone: '212600000000',
      startDate: new Date('2030-01-10'),
      endDate: new Date('2030-01-15'),
      totalPrice: 1500,
      status: 'confirmed',
    },
  });
  await prisma.lead.create({
    data: { agencyId: B.id, carName: 'B Car', location: 'car-card' },
  });

  /* ------------------------------- READS ---------------------------------- */

  const aCars = await getAllCars(A.id);
  assert.equal(aCars.length, 1, 'A should see exactly its own 1 car');
  assert.equal(aCars[0].id, aCar.id, 'A should see A car, not B car');
  ok('getAllCars(A) returns only A cars');

  const found = await getCarBySlug(A.id, SHARED_SLUG);
  assert.ok(found, 'A resolves the shared slug');
  assert.equal(found!.id, aCar.id, 'shared slug resolves to A car for A');
  const foundForB = await getCarBySlug(B.id, SHARED_SLUG);
  assert.equal(foundForB!.id, bCar.id, 'shared slug resolves to B car for B');
  assert.notEqual(found!.id, foundForB!.id, 'same slug, different rows per tenant');
  ok('getCarBySlug is tenant-scoped for a shared slug');

  const aViaHelper = await tenantDb(A.id).car.findMany({});
  assert.ok(
    aViaHelper.every((c) => c.id !== bCar.id),
    'tenantDb(A).car.findMany must never include B car',
  );
  ok('tenantDb(A).car.findMany excludes B car');

  const aBookingCount = await tenantDb(A.id).booking.count({});
  assert.equal(aBookingCount, 0, 'A has 0 bookings; B booking is invisible');
  const bBookingCount = await tenantDb(B.id).booking.count({});
  assert.equal(bBookingCount, 1, 'B sees its own booking');
  ok('tenantDb booking.count is tenant-scoped');

  const aLeadCount = await tenantDb(A.id).lead.count({});
  assert.equal(aLeadCount, 0, 'A has 0 leads; B lead is invisible');
  ok('tenantDb lead.count is tenant-scoped');

  /* --------------------------- AVAILABILITY ------------------------------- */

  // A cannot see B's booking on B's car, so within A's scope that car id is
  // "available"; within B's scope it is correctly busy.
  const aSeesBcarFree = await isCarAvailable(A.id, bCar.id, '2030-01-11', '2030-01-13');
  const bSeesBcarBusy = await isCarAvailable(B.id, bCar.id, '2030-01-11', '2030-01-13');
  assert.equal(aSeesBcarFree, true, 'A cannot see B booking (scoped out)');
  assert.equal(bSeesBcarBusy, false, 'B correctly sees its own booking');
  ok('isCarAvailable is tenant-scoped');

  const aAvail = await findAvailableCars(A.id, '2030-01-11', '2030-01-13');
  assert.ok(
    aAvail.every((c) => c.id !== bCar.id),
    'findAvailableCars(A) must never include B car',
  );
  ok('findAvailableCars(A) excludes B cars');

  /* ------------------------------- WRITES --------------------------------- */

  const delRes = await tenantDb(A.id).car.deleteMany({ where: { id: bCar.id } });
  assert.equal(delRes.count, 0, 'A cannot delete B car');
  const bCarStill = await prisma.car.findUnique({ where: { id: bCar.id } });
  assert.ok(bCarStill, 'B car still exists after A delete attempt');
  ok('tenantDb(A).car.deleteMany cannot delete B car');

  const updRes = await tenantDb(A.id).booking.updateMany({
    where: { carId: bCar.id },
    data: { status: 'cancelled' },
  });
  assert.equal(updRes.count, 0, 'A cannot update B booking');
  ok('tenantDb(A).booking.updateMany cannot touch B booking');

  console.log(`\nAll ${passed} isolation checks passed.`);
}

main()
  .catch((e) => {
    console.error('\nISOLATION TEST FAILED:\n', e);
    process.exitCode = 1;
  })
  .finally(async () => {
    // Cleanup: remove both throwaway agencies (cascade removes cars/bookings/leads).
    await prisma.agency
      .deleteMany({ where: { slug: { in: [`iso-a-${SUF}`, `iso-b-${SUF}`] } } })
      .catch(() => {});
    await prisma.$disconnect();
  });
