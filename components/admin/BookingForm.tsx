'use client';

import { useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { siteConfig } from '@/data/config';
import { calculateDays, rateForDays, formatPrice } from '@/lib/pricing';
import { bookingStatuses } from '@/lib/validation';
import {
  createBookingAction,
  type BookingFormState,
} from '@/app/admin/(dashboard)/bookings/actions';

/** Minimal car info the form needs for the live price estimate. */
export interface CarOption {
  id: string;
  name: string;
  days1to3: number;
  days4to7: number;
  days8plus: number;
}

function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="mt-1 text-xs text-red-600" role="alert">
      {error}
    </p>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Saving…' : 'Log booking'}
    </button>
  );
}

/**
 * Manual booking entry form. The total price preview uses the exact same
 * tiered-pricing logic (lib/pricing) that the server action uses to store it.
 */
export function BookingForm({ cars }: { cars: CarOption[] }) {
  const [state, formAction] = useFormState<BookingFormState, FormData>(
    createBookingAction,
    {},
  );
  const errors = state.errors ?? {};

  const [carId, setCarId] = useState(cars[0]?.id ?? '');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const car = cars.find((c) => c.id === carId);
  const days = calculateDays(startDate, endDate);
  const rate = car
    ? rateForDays(
        { days1to3: car.days1to3, days4to7: car.days4to7, days8plus: car.days8plus },
        days,
      )
    : 0;
  const total = days * rate;

  return (
    <form action={formAction} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label htmlFor="bk-car" className="mb-1 block text-sm font-medium text-slate-700">Car</label>
        <select
          id="bk-car" name="carId" className="input"
          value={carId} onChange={(e) => setCarId(e.target.value)}
        >
          {cars.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <FieldError error={errors.carId} />
      </div>

      <div>
        <label htmlFor="bk-customer" className="mb-1 block text-sm font-medium text-slate-700">Customer name</label>
        <input id="bk-customer" name="customerName" type="text" className="input" placeholder="e.g. John Smith" />
        <FieldError error={errors.customerName} />
      </div>

      <div>
        <label htmlFor="bk-phone" className="mb-1 block text-sm font-medium text-slate-700">Phone</label>
        <input id="bk-phone" name="phone" type="tel" className="input" placeholder="+212 6…" />
        <FieldError error={errors.phone} />
      </div>

      <div>
        <label htmlFor="bk-start" className="mb-1 block text-sm font-medium text-slate-700">Start date</label>
        <input
          id="bk-start" name="startDate" type="date" className="input"
          value={startDate} onChange={(e) => setStartDate(e.target.value)}
        />
        <FieldError error={errors.startDate} />
      </div>

      <div>
        <label htmlFor="bk-end" className="mb-1 block text-sm font-medium text-slate-700">End date</label>
        <input
          id="bk-end" name="endDate" type="date" className="input"
          min={startDate || undefined}
          value={endDate} onChange={(e) => setEndDate(e.target.value)}
        />
        <FieldError error={errors.endDate} />
      </div>

      <div>
        <label htmlFor="bk-status" className="mb-1 block text-sm font-medium text-slate-700">Status</label>
        <select id="bk-status" name="status" className="input capitalize" defaultValue="confirmed">
          {bookingStatuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="bk-notes" className="mb-1 block text-sm font-medium text-slate-700">Notes (optional)</label>
        <input id="bk-notes" name="notes" type="text" className="input" placeholder="e.g. airport pickup, child seat" />
      </div>

      {/* Live auto-calculated total (same tier logic is applied server-side). */}
      <div className="flex items-end">
        <div className="w-full rounded-xl bg-primary-50 px-4 py-2.5">
          <p className="text-xs font-medium text-primary-700">Total (auto-calculated)</p>
          <p className="text-lg font-extrabold text-primary-900">
            {days > 0
              ? `${formatPrice(total, siteConfig.currency)} · ${days}d × ${formatPrice(rate, siteConfig.currency)}`
              : '—'}
          </p>
        </div>
      </div>

      <div className="sm:col-span-2 lg:col-span-3">
        <SubmitButton />
      </div>
    </form>
  );
}
