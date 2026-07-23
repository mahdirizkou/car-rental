import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/db';

/**
 * =============================================================================
 * DATE-BASED AVAILABILITY
 * =============================================================================
 * A car's `available` boolean is a manual "in service / out of service"
 * kill-switch. Real day-to-day availability is derived from BOOKINGS: a car is
 * unavailable for a date range if a booking with status `pending` or
 * `confirmed` overlaps it.
 *
 * Overlap rule (half-open intervals, so same-day turnover is allowed):
 *     existing.startDate < requestedEnd  AND  existing.endDate > requestedStart
 *
 * Every function accepts an optional Prisma client so it can run inside a
 * `$transaction` (used to re-check availability atomically before inserting).
 * =============================================================================
 */

/** Booking statuses that make a car unavailable for their date range. */
export const BUSY_STATUSES = ['pending', 'confirmed'] as const;

/** Either the shared client or an interactive-transaction client. */
type Db = typeof prisma | Prisma.TransactionClient;

export interface BusyRange {
  startDate: Date;
  endDate: Date;
  status: string;
}

/** Coerce a yyyy-mm-dd string (or Date) to a Date at UTC midnight. */
export function toDate(input: string | Date): Date {
  return input instanceof Date ? input : new Date(input);
}

/**
 * Is the car free for the whole [startDate, endDate) window?
 * Returns false if any pending/confirmed booking overlaps it.
 *
 * @param opts.excludeBookingId  Ignore this booking (when editing it).
 * @param opts.client            Prisma client / transaction client to use.
 */
export async function isCarAvailable(
  agencyId: string,
  carId: string,
  startDate: string | Date,
  endDate: string | Date,
  opts: { excludeBookingId?: string; client?: Db } = {},
): Promise<boolean> {
  const db = opts.client ?? prisma;
  const start = toDate(startDate);
  const end = toDate(endDate);

  const overlapping = await db.booking.count({
    where: {
      agencyId,
      carId,
      status: { in: [...BUSY_STATUSES] },
      startDate: { lt: end },
      endDate: { gt: start },
      ...(opts.excludeBookingId ? { id: { not: opts.excludeBookingId } } : {}),
    },
  });

  return overlapping === 0;
}

/**
 * Upcoming busy date ranges for a car (for calendars and the AI agent).
 * Only returns ranges that end after `fromDate` (default: now).
 */
export async function getUnavailableRanges(
  agencyId: string,
  carId: string,
  fromDate: Date = new Date(),
  client?: Db,
): Promise<BusyRange[]> {
  const db = client ?? prisma;
  return db.booking.findMany({
    where: {
      agencyId,
      carId,
      status: { in: [...BUSY_STATUSES] },
      endDate: { gt: fromDate },
    },
    orderBy: { startDate: 'asc' },
    select: { startDate: true, endDate: true, status: true },
  });
}

/**
 * The next date a car becomes free at/after `fromDate`, given the conflicts in
 * a requested window. Returns the latest end date among overlapping busy
 * bookings — i.e. when the car is handed back — or null if already free.
 */
export async function getNextAvailableDate(
  agencyId: string,
  carId: string,
  startDate: string | Date,
  endDate: string | Date,
  client?: Db,
): Promise<Date | null> {
  const db = client ?? prisma;
  const start = toDate(startDate);
  const end = toDate(endDate);

  const conflicts = await db.booking.findMany({
    where: {
      agencyId,
      carId,
      status: { in: [...BUSY_STATUSES] },
      startDate: { lt: end },
      endDate: { gt: start },
    },
    orderBy: { endDate: 'desc' },
    take: 1,
    select: { endDate: true },
  });

  return conflicts[0]?.endDate ?? null;
}

/**
 * All cars that are in service (`available = true`), optionally filtered by
 * category, that have NO overlapping pending/confirmed booking for the window.
 * Returns the raw Car rows (callers map to whatever shape they need).
 */
export async function findAvailableCars(
  agencyId: string,
  startDate: string | Date,
  endDate: string | Date,
  category?: string,
  client?: Db,
) {
  const db = client ?? prisma;
  const start = toDate(startDate);
  const end = toDate(endDate);

  const [cars, busy] = await Promise.all([
    db.car.findMany({
      where: { agencyId, available: true, ...(category ? { category } : {}) },
      orderBy: { createdAt: 'asc' },
    }),
    db.booking.findMany({
      where: {
        agencyId,
        status: { in: [...BUSY_STATUSES] },
        startDate: { lt: end },
        endDate: { gt: start },
      },
      select: { carId: true },
    }),
  ]);

  const busyIds = new Set(busy.map((b) => b.carId));
  return cars.filter((car) => !busyIds.has(car.id));
}
