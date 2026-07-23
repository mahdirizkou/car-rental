'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { getEntitlements } from '@/lib/entitlements';
import { calculateDays, rateForDays } from '@/lib/pricing';
import { isCarAvailable, BUSY_STATUSES } from '@/lib/availability';
import { revalidateAdmin, revalidateCarPages } from '@/lib/revalidate';
import {
  bookingSchema,
  bookingStatuses,
  zodErrors,
  type BookingStatus,
} from '@/lib/validation';

export interface BookingFormState {
  errors?: Record<string, string>;
}

/** Does this status occupy the car's calendar (pending/confirmed)? */
function isBusyStatus(status: string): boolean {
  return (BUSY_STATUSES as readonly string[]).includes(status);
}

/**
 * Log a booking manually (bookings are agreed on WhatsApp; the admin records
 * them here). The total price is auto-calculated from the car's tiered
 * pricing using the same lib/pricing logic as the public booking modal.
 *
 * Overlapping pending/confirmed bookings are rejected. The availability check
 * and the insert run inside a single `$transaction`, and availability is
 * RE-CHECKED inside the transaction to guard against race conditions (two
 * bookings for the same slot arriving at the same time).
 */
export async function createBookingAction(
  _prev: BookingFormState,
  formData: FormData,
): Promise<BookingFormState> {
  const { agencyId } = await requireUser();

  const parsed = bookingSchema.safeParse({
    carId: formData.get('carId'),
    customerName: formData.get('customerName'),
    phone: formData.get('phone'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
    status: formData.get('status'),
    notes: formData.get('notes') ?? undefined,
  });
  if (!parsed.success) return { errors: zodErrors(parsed.error) };
  const input = parsed.data;

  // Entitlement gate: writes require an active subscription.
  const agency = await prisma.agency.findUniqueOrThrow({ where: { id: agencyId } });
  if (!getEntitlements(agency).canWrite) {
    return { errors: { _form: 'Your subscription is inactive. Update billing to log bookings.' } };
  }

  const car = await prisma.car.findFirst({
    where: { id: input.carId, agencyId },
  });
  if (!car) return { errors: { carId: 'Car not found' } };

  const days = calculateDays(input.startDate, input.endDate);
  const rate = rateForDays(
    {
      days1to3: car.priceDays1to3,
      days4to7: car.priceDays4to7,
      days8plus: car.priceDays8plus,
    },
    days,
  );

  try {
    await prisma.$transaction(async (tx) => {
      // Only pending/confirmed bookings occupy the calendar; a historical
      // completed/cancelled record never needs an availability check.
      if (isBusyStatus(input.status)) {
        const free = await isCarAvailable(agencyId, car.id, input.startDate, input.endDate, {
          client: tx,
        });
        if (!free) throw new BookingConflictError();
      }

      await tx.booking.create({
        data: {
          agencyId,
          carId: car.id,
          customerName: input.customerName,
          phone: input.phone,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
          totalPrice: days * rate,
          status: input.status,
          notes: input.notes?.trim() || null,
        },
      });
    });
  } catch (e) {
    if (e instanceof BookingConflictError) {
      return {
        errors: {
          startDate:
            'This car is already booked for overlapping dates. Pick a different range.',
        },
      };
    }
    throw e;
  }

  revalidateCarPages(car.slug);
  revalidateAdmin();
  redirect('/dashboard/bookings');
}

/** Thrown inside the booking transaction when the slot is already taken. */
class BookingConflictError extends Error {}

/** Update a booking's status (pending/confirmed/completed/cancelled). */
export async function updateBookingStatusAction(
  bookingId: string,
  status: string,
): Promise<void> {
  const { agencyId } = await requireUser();
  if (!bookingStatuses.includes(status as BookingStatus)) return;
  // Ownership: only touch a booking in the caller's agency.
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, agencyId },
    select: { id: true, car: { select: { slug: true } } },
  });
  if (!booking) return;
  // A status change frees up or occupies the calendar, so revalidate the car's
  // public pages too.
  await prisma.booking.update({ where: { id: booking.id }, data: { status } });
  revalidateCarPages(booking.car.slug);
  revalidateAdmin();
}

/** Delete a booking record. */
export async function deleteBookingAction(bookingId: string): Promise<void> {
  const { agencyId } = await requireUser();
  const booking = await prisma.booking.findFirst({
    where: { id: bookingId, agencyId },
    select: { id: true, car: { select: { slug: true } } },
  });
  if (!booking) return;
  await prisma.booking.delete({ where: { id: booking.id } });
  revalidateCarPages(booking.car.slug);
  revalidateAdmin();
}
