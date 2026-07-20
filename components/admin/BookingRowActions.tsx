'use client';

import { useState, useTransition } from 'react';
import { bookingStatuses } from '@/lib/validation';
import {
  updateBookingStatusAction,
  deleteBookingAction,
} from '@/app/admin/(dashboard)/bookings/actions';

const statusStyles: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-slate-100 text-slate-600 border-slate-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
};

/** Inline status selector + one-click confirm + delete (with confirm). */
export function BookingRowActions({
  bookingId,
  status,
}: {
  bookingId: string;
  status: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-end gap-2">
      {/* One-click confirm for pending bookings (AI or manual). */}
      {status === 'pending' && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => updateBookingStatusAction(bookingId, 'confirmed'))
          }
          className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {pending ? '…' : '✓ Confirm'}
        </button>
      )}

      <select
        aria-label="Booking status"
        className={`rounded-lg border px-2 py-1 text-xs font-semibold capitalize ${statusStyles[status] ?? statusStyles.pending}`}
        value={status}
        disabled={pending}
        onChange={(e) =>
          startTransition(() => updateBookingStatusAction(bookingId, e.target.value))
        }
      >
        {bookingStatuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      {confirming ? (
        <span className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pending}
            onClick={() => startTransition(() => deleteBookingAction(bookingId))}
            className="rounded bg-red-600 px-2 py-1 text-xs font-bold text-white hover:bg-red-700"
          >
            {pending ? '…' : 'Confirm'}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded px-1.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
          >
            Cancel
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-lg border border-red-200 px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
          aria-label="Delete booking"
        >
          ✕
        </button>
      )}
    </div>
  );
}
