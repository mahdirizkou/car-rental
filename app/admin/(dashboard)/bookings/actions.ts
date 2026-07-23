'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { getDefaultAgencyId } from '@/lib/tenant';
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
  await requireAdmin();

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

  // Phase 1: default agency. Phase 2 derives agencyId from the session.
  const agencyId = await getDefaultAgencyId();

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
  redirect('/admin/bookings');
}

/** Thrown inside the booking transaction when the slot is already taken. */
class BookingConflictError extends Error {}

/** Update a booking's status (pending/confirmed/completed/cancelled). */
export async function updateBookingStatusAction(
  bookingId: string,
  status: string,
): Promise<void> {
  await requireAdmin();
  if (!bookingStatuses.includes(status as BookingStatus)) return;
  // A status change frees up or occupies the calendar, so revalidate the car's
  // public pages too.
  const booking = await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
    select: { car: { select: { slug: true } } },
  });
  revalidateCarPages(booking.car.slug);
  revalidateAdmin();
}

/** Delete a booking record. */
export async function deleteBookingAction(bookingId: string): Promise<void> {
  await requireAdmin();
  const booking = await prisma.booking.delete({
    where: { id: bookingId },
    select: { car: { select: { slug: true } } },
  });
  revalidateCarPages(booking.car.slug);
  revalidateAdmin();
}
