'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import {
  deleteCarAction,
  toggleAvailableAction,
  toggleFeaturedAction,
} from '@/app/admin/(dashboard)/cars/actions';

/**
 * Row controls for the cars table: quick availability/featured toggles,
 * edit link, and delete with a confirmation dialog.
 */
export function CarRowActions({
  carId,
  carName,
  available,
  featured,
}: {
  carId: string;
  carName: string;
  available: boolean;
  featured: boolean;
}) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center justify-end gap-2">
      {/* Quick toggles */}
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => toggleAvailableAction(carId))}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          available
            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
            : 'bg-red-50 text-red-700 hover:bg-red-100'
        }`}
        title="Toggle availability"
      >
        {available ? 'Available' : 'Unavailable'}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => toggleFeaturedAction(carId))}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
          featured
            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
        }`}
        title="Toggle featured"
      >
        ★ {featured ? 'Featured' : 'Feature'}
      </button>

      <Link
        href={`/admin/cars/${carId}/edit`}
        className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50"
      >
        Edit
      </Link>

      {/* Delete with confirmation */}
      {confirming ? (
        <span className="flex items-center gap-1.5 rounded-lg bg-red-50 px-2 py-1">
          <span className="text-xs text-red-700">Delete “{carName}”?</span>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await deleteCarAction(carId);
                setConfirming(false);
              })
            }
            className="rounded bg-red-600 px-2 py-0.5 text-xs font-bold text-white hover:bg-red-700"
          >
            {pending ? '…' : 'Yes'}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200"
          >
            No
          </button>
        </span>
      ) : (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
        >
          Delete
        </button>
      )}
    </div>
  );
}
