'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireAdmin } from '@/lib/auth';
import { calculateDays, rateForDays } from '@/lib/pricing';
import {
  bookingSchema,
  bookingStatuses,
  zodErrors,
  type BookingStatus,
} from '@/lib/validation';

export interface BookingFormState {
  errors?: Record<string, string>;
}

/**
 * Log a booking manually (bookings are agreed on WhatsApp; the admin records
 * them here). The total price is auto-calculated from the car's tiered
 * pricing using the same lib/pricing logic as the public booking modal.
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

  const car = await prisma.car.findUnique({ where: { id: parsed.data.carId } });
  if (!car) return { errors: { carId: 'Car not found' } };

  const days = calculateDays(parsed.data.startDate, parsed.data.endDate);
  const rate = rateForDays(
    {
      days1to3: car.priceDays1to3,
      days4to7: car.priceDays4to7,
      days8plus: car.priceDays8plus,
    },
    days,
  );

  await prisma.booking.create({
    data: {
      carId: car.id,
      customerName: parsed.data.customerName,
      phone: parsed.data.phone,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      totalPrice: days * rate,
      status: parsed.data.status,
      notes: parsed.data.notes?.trim() || null,
    },
  });

  revalidatePath('/admin/bookings');
  revalidatePath('/admin');
  redirect('/admin/bookings');
}

/** Update a booking's status (pending/confirmed/completed/cancelled). */
export async function updateBookingStatusAction(
  bookingId: string,
  status: string,
): Promise<void> {
  await requireAdmin();
  if (!bookingStatuses.includes(status as BookingStatus)) return;
  await prisma.booking.update({
    where: { id: bookingId },
    data: { status },
  });
  revalidatePath('/admin/bookings');
  revalidatePath('/admin');
}

/** Delete a booking record. */
export async function deleteBookingAction(bookingId: string): Promise<void> {
  await requireAdmin();
  await prisma.booking.delete({ where: { id: bookingId } });
  revalidatePath('/admin/bookings');
  revalidatePath('/admin');
}
