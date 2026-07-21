'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, format } from '@/i18n';
import { estimatePrice, formatPrice } from '@/lib/pricing';
import {
  buildBookingMessage,
  buildWhatsAppLink,
  type BookingDetails,
} from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { CloseIcon, WhatsAppIcon, CalendarIcon } from '@/components/ui/icons';

/** Today's date as yyyy-mm-dd, used to block past dates in the date inputs. */
function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

interface BookingModalProps {
  car: Car;
  open: boolean;
  onClose: () => void;
  locale: Locale;
  /** Where the modal was opened from (analytics). */
  trackingLocation: string;
}

/**
 * Booking modal: collects the customer's details, shows a LIVE price estimate
 * from the car's tiered pricing, validates the dates, and — on submit — opens a
 * pre-filled WhatsApp chat (in the current language) in a new tab.
 */
export function BookingModal({
  car,
  open,
  onClose,
  locale,
  trackingLocation,
}: BookingModalProps) {
  const dict = getDictionary(locale);
  const t = dict.bookingModal;
  // Localized pickup/drop-off options (display text = value sent in message).
  const locationOptions = useMemo(
    () => siteConfig.locations.map((loc) => pick(loc, locale)),
    [locale],
  );

  const [form, setForm] = useState<BookingDetails>({
    fullName: '',
    pickupDate: '',
    returnDate: '',
    pickupLocation: locationOptions[0],
    dropoffLocation: locationOptions[0],
    notes: '',
  });

  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = 'hidden';
    const t = setTimeout(() => firstFieldRef.current?.focus(), 50);
    return () => {
      document.body.style.overflow = '';
      clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // ---- Validation ---------------------------------------------------------
  const errors = useMemo(() => {
    const e: Partial<Record<keyof BookingDetails, string>> = {};
    const today = todayISO();

    if (!form.fullName.trim()) e.fullName = t.errName;

    if (!form.pickupDate) {
      e.pickupDate = t.errPast;
    } else if (form.pickupDate < today) {
      e.pickupDate = t.errPast;
    }

    if (!form.returnDate) {
      e.returnDate = t.errReturn;
    } else if (form.pickupDate && form.returnDate < form.pickupDate) {
      e.returnDate = t.errReturn;
    }

    return e;
  }, [form, t]);

  const isValid = Object.keys(errors).length === 0;

  // ---- Live price estimate -----------------------------------------------
  const estimate = useMemo(
    () => estimatePrice(car, form.pickupDate, form.returnDate),
    [car, form.pickupDate, form.returnDate],
  );

  // ---- Real availability check (against the database) --------------------
  type AvailState =
    | { status: 'idle' }
    | { status: 'checking' }
    | { status: 'available' }
    | { status: 'unavailable'; nextDate: string | null };
  const [avail, setAvail] = useState<AvailState>({ status: 'idle' });

  // Only meaningful once both dates are chosen and internally valid.
  const datesReady =
    !!form.pickupDate &&
    !!form.returnDate &&
    !errors.pickupDate &&
    !errors.returnDate;

  useEffect(() => {
    if (!open || !datesReady) {
      setAvail({ status: 'idle' });
      return;
    }
    let cancelled = false;
    setAvail({ status: 'checking' });
    const params = new URLSearchParams({
      carId: car.id,
      startDate: form.pickupDate,
      endDate: form.returnDate,
    });
    // Small debounce so we don't fire on every keystroke.
    const timer = setTimeout(() => {
      fetch(`/api/availability?${params.toString()}`)
        .then((r) => (r.ok ? r.json() : Promise.reject(r)))
        .then((data: { available: boolean; nextAvailableDate: string | null }) => {
          if (cancelled) return;
          setAvail(
            data.available
              ? { status: 'available' }
              : { status: 'unavailable', nextDate: data.nextAvailableDate },
          );
        })
        .catch(() => {
          // On any error, don't block the user — fall back to idle.
          if (!cancelled) setAvail({ status: 'idle' });
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [open, datesReady, car.id, form.pickupDate, form.returnDate]);

  const dateLocale: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-MA' };
  const fmtDate = (iso: string) =>
    new Date(iso).toLocaleDateString(dateLocale[locale], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const update = (field: keyof BookingDetails, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!isValid || avail.status === 'unavailable') return;
    const message = buildBookingMessage(car, form, dict.wa);
    trackWhatsAppClick(car.name, trackingLocation);
    window.open(buildWhatsAppLink(message), '_blank', 'noopener,noreferrer');
    onClose();
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="animate-fade-in max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 id="booking-modal-title" className="text-lg font-bold text-slate-900">
              {t.title.replace('{name}', car.name)}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">{dict.contact.formIntro}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 p-5" noValidate>
          <Field label={t.fullName} htmlFor="bk-name" error={errors.fullName}>
            <input
              ref={firstFieldRef}
              id="bk-name"
              type="text"
              value={form.fullName}
              onChange={(e) => update('fullName', e.target.value)}
              placeholder={t.fullNamePlaceholder}
              className="input"
              autoComplete="name"
              aria-invalid={!!errors.fullName}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t.pickupDate} htmlFor="bk-pickup-date" error={errors.pickupDate}>
              <input
                id="bk-pickup-date"
                type="date"
                min={todayISO()}
                value={form.pickupDate}
                onChange={(e) => update('pickupDate', e.target.value)}
                className="input"
                aria-invalid={!!errors.pickupDate}
              />
            </Field>
            <Field label={t.returnDate} htmlFor="bk-return-date" error={errors.returnDate}>
              <input
                id="bk-return-date"
                type="date"
                min={form.pickupDate || todayISO()}
                value={form.returnDate}
                onChange={(e) => update('returnDate', e.target.value)}
                className="input"
                aria-invalid={!!errors.returnDate}
              />
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label={t.pickupLocation} htmlFor="bk-pickup-loc">
              <select
                id="bk-pickup-loc"
                value={form.pickupLocation}
                onChange={(e) => update('pickupLocation', e.target.value)}
                className="input"
              >
                {locationOptions.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.dropoffLocation} htmlFor="bk-dropoff-loc">
              <select
                id="bk-dropoff-loc"
                value={form.dropoffLocation}
                onChange={(e) => update('dropoffLocation', e.target.value)}
                className="input"
              >
                {locationOptions.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label={t.notes} htmlFor="bk-notes">
            <textarea
              id="bk-notes"
              value={form.notes}
              onChange={(e) => update('notes', e.target.value)}
              placeholder={t.notesPlaceholder}
              rows={2}
              className="input resize-none"
            />
          </Field>

          {/* Live price estimate */}
          <div className="rounded-xl bg-primary-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-primary-800">
              <CalendarIcon className="h-4 w-4" />
              {t.estimate}
            </div>
            {estimate.days > 0 ? (
              <p className="mt-1 text-sm text-primary-900">
                <span className="text-lg font-bold">
                  {formatPrice(estimate.total, siteConfig.currency)}
                </span>{' '}
                <span className="text-primary-700">
                  ({estimate.days} {estimate.days === 1 ? t.day : t.days} ×{' '}
                  {formatPrice(estimate.dailyRate, siteConfig.currency)})
                </span>
              </p>
            ) : (
              <p className="mt-1 text-sm text-primary-700">{t.fillDates}</p>
            )}
            <p className="mt-1 text-xs text-primary-600">{dict.carDetail.included}</p>
          </div>

          {/* Real availability feedback (from the database) */}
          {avail.status === 'checking' && (
            <p className="text-sm text-slate-500">{t.checking}</p>
          )}
          {avail.status === 'available' && (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              {t.datesAvailable}
            </p>
          )}
          {avail.status === 'unavailable' && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
              {t.datesUnavailable}
              {avail.nextDate && (
                <span className="mt-0.5 block text-red-600">
                  {format(t.nextAvailable, { date: fmtDate(avail.nextDate) })}
                </span>
              )}
            </p>
          )}

          <button
            type="submit"
            disabled={!isValid || avail.status === 'unavailable' || avail.status === 'checking'}
            className="btn-whatsapp w-full text-base"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {t.send}
          </button>
        </form>
      </div>
    </div>
  );
}

/** Small labelled form field wrapper with inline error text. */
function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
