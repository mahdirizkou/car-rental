'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import type { Car } from '@/types';
import { carCategories, transmissions, fuelTypes } from '@/lib/validation';
import type { CarFormState } from '@/app/admin/(dashboard)/cars/actions';

/** One editable image row: URL (typed or uploaded) + trilingual alt text. */
interface ImageRow {
  src: string;
  altEn: string;
  altFr: string;
  altAr: string;
}

interface CarFormProps {
  /** Existing car when editing; null when creating. */
  car: Car | null;
  action: (prev: CarFormState, formData: FormData) => Promise<CarFormState>;
  submitLabel: string;
}

/** Turn a car name into a URL slug, e.g. "Kia Picanto 2024" → "rent-kia-picanto-2024". */
function slugify(name: string): string {
  const base = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base ? `rent-${base}` : '';
}

function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p className="mt-1 text-xs text-red-600" role="alert">
      {error}
    </p>
  );
}

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-primary">
      {pending ? 'Saving…' : label}
    </button>
  );
}

/**
 * Shared Add/Edit car form. All text content is trilingual (en/fr/ar) to match
 * the public site. Validation happens server-side with zod; errors come back
 * through useFormState and are shown next to each field.
 */
export function CarForm({ car, action, submitLabel }: CarFormProps) {
  const [state, formAction] = useFormState<CarFormState, FormData>(action, {});
  const errors = state.errors ?? {};

  const [name, setName] = useState(car?.name ?? '');
  const [slug, setSlug] = useState(car?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(car));
  const [images, setImages] = useState<ImageRow[]>(
    car?.images.map((img) => ({
      src: img.src,
      altEn: img.alt.en,
      altFr: img.alt.fr,
      altAr: img.alt.ar,
    })) ?? [{ src: '', altEn: '', altFr: '', altAr: '' }],
  );
  const [uploadError, setUploadError] = useState('');

  const onNameChange = (value: string) => {
    setName(value);
    if (!slugTouched) setSlug(slugify(value));
  };

  const updateImage = (index: number, patch: Partial<ImageRow>) =>
    setImages((rows) => rows.map((row, i) => (i === index ? { ...row, ...patch } : row)));

  const removeImage = (index: number) =>
    setImages((rows) => rows.filter((_, i) => i !== index));

  const addImage = () =>
    setImages((rows) => [...rows, { src: '', altEn: '', altFr: '', altAr: '' }]);

  /** Upload a file for a given row via /api/admin/upload. */
  const uploadFile = async (index: number, file: File) => {
    setUploadError('');
    const body = new FormData();
    body.append('file', file);
    const res = await fetch('/api/admin/upload', { method: 'POST', body });
    const json = await res.json();
    if (!res.ok) {
      setUploadError(json.error ?? 'Upload failed');
      return;
    }
    updateImage(index, { src: json.src });
  };

  return (
    <form action={formAction} className="space-y-8">
      {/* Images travel as JSON in a hidden field. */}
      <input type="hidden" name="images" value={JSON.stringify(images)} />

      {/* ------------------------------ Basics ------------------------------ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Basics</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="car-name" className="mb-1 block text-sm font-medium text-slate-700">
              Name (shown in all languages)
            </label>
            <input
              id="car-name" name="name" type="text" className="input"
              placeholder="e.g. Kia Picanto 2024"
              value={name} onChange={(e) => onNameChange(e.target.value)}
            />
            <FieldError error={errors.name} />
          </div>
          <div>
            <label htmlFor="car-brand" className="mb-1 block text-sm font-medium text-slate-700">
              Brand
            </label>
            <input
              id="car-brand" name="brand" type="text" className="input"
              placeholder="e.g. Kia" defaultValue={car?.brand ?? ''}
            />
            <FieldError error={errors.brand} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="car-slug" className="mb-1 block text-sm font-medium text-slate-700">
              URL slug <span className="text-xs text-slate-400">(auto-generated from the name — edit if needed)</span>
            </label>
            <input
              id="car-slug" name="slug" type="text" className="input font-mono text-xs"
              value={slug}
              onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }}
            />
            <FieldError error={errors.slug} />
          </div>
          <div>
            <label htmlFor="car-category" className="mb-1 block text-sm font-medium text-slate-700">Category</label>
            <select id="car-category" name="category" className="input capitalize" defaultValue={car?.category ?? 'economy'}>
              {carCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="car-year" className="mb-1 block text-sm font-medium text-slate-700">Year</label>
            <input id="car-year" name="year" type="number" className="input" defaultValue={car?.year ?? new Date().getFullYear()} />
            <FieldError error={errors.year} />
          </div>
        </div>
      </section>

      {/* ------------------------------- Specs ------------------------------ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Specifications</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="car-transmission" className="mb-1 block text-sm font-medium text-slate-700">Transmission</label>
            <select id="car-transmission" name="transmission" className="input capitalize" defaultValue={car?.transmission ?? 'manual'}>
              {transmissions.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="car-fuel" className="mb-1 block text-sm font-medium text-slate-700">Fuel</label>
            <select id="car-fuel" name="fuel" className="input capitalize" defaultValue={car?.fuel ?? 'petrol'}>
              {fuelTypes.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="car-seats" className="mb-1 block text-sm font-medium text-slate-700">Seats</label>
            <input id="car-seats" name="seats" type="number" className="input" defaultValue={car?.seats ?? 5} />
            <FieldError error={errors.seats} />
          </div>
          <div>
            <label htmlFor="car-doors" className="mb-1 block text-sm font-medium text-slate-700">Doors</label>
            <input id="car-doors" name="doors" type="number" className="input" defaultValue={car?.doors ?? 5} />
            <FieldError error={errors.doors} />
          </div>
          <div>
            <label htmlFor="car-luggage" className="mb-1 block text-sm font-medium text-slate-700">Luggage (bags)</label>
            <input id="car-luggage" name="luggage" type="number" className="input" defaultValue={car?.luggage ?? 2} />
            <FieldError error={errors.luggage} />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input name="ac" type="checkbox" defaultChecked={car?.ac ?? true} className="h-4 w-4 accent-primary-600" />
              Air conditioning
            </label>
          </div>
        </div>
      </section>

      {/* ------------------------------ Pricing ----------------------------- */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Pricing (per day)</h2>
        <p className="mt-1 text-xs text-slate-400">
          Tip: keep “Headline price” equal to the 1–3 days tier.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {(
            [
              ['pricePerDay', 'Headline price', car?.pricePerDay],
              ['priceDays1to3', '1–3 days', car?.tieredPricing.days1to3],
              ['priceDays4to7', '4–7 days', car?.tieredPricing.days4to7],
              ['priceDays8plus', '8+ days', car?.tieredPricing.days8plus],
            ] as const
          ).map(([field, label, value]) => (
            <div key={field}>
              <label htmlFor={`car-${field}`} className="mb-1 block text-sm font-medium text-slate-700">
                {label}
              </label>
              <input id={`car-${field}`} name={field} type="number" className="input" defaultValue={value ?? ''} />
              <FieldError error={errors[field]} />
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------- Descriptions --------------------------- */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-bold text-slate-900">Description (per language)</h2>
        <div className="mt-4 space-y-4">
          {(
            [
              ['descriptionEn', 'English', car?.description.en, 'ltr'],
              ['descriptionFr', 'Français', car?.description.fr, 'ltr'],
              ['descriptionAr', 'العربية', car?.description.ar, 'rtl'],
            ] as const
          ).map(([field, label, value, dir]) => (
            <div key={field}>
              <label htmlFor={`car-${field}`} className="mb-1 block text-sm font-medium text-slate-700">
                {label}
              </label>
              <textarea
                id={`car-${field}`} name={field} rows={3} className="input"
                dir={dir} defaultValue={value ?? ''}
              />
              <FieldError error={errors[field]} />
            </div>
          ))}
        </div>

        <h3 className="mt-6 text-sm font-bold text-slate-900">
          Highlights <span className="font-normal text-slate-400">(one per line)</span>
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {(
            [
              ['highlightsEn', 'English', car?.highlights.en, 'ltr'],
              ['highlightsFr', 'Français', car?.highlights.fr, 'ltr'],
              ['highlightsAr', 'العربية', car?.highlights.ar, 'rtl'],
            ] as const
          ).map(([field, label, value, dir]) => (
            <div key={field}>
              <label htmlFor={`car-${field}`} className="mb-1 block text-xs font-medium text-slate-500">
                {label}
              </label>
              <textarea
                id={`car-${field}`} name={field} rows={4} className="input text-sm"
                dir={dir} defaultValue={(value ?? []).join('\n')}
              />
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ Images ------------------------------ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            Images <span className="font-normal text-slate-400">(first = thumbnail)</span>
          </h2>
          <button type="button" onClick={addImage} className="btn-outline !py-1.5 text-xs">
            + Add image
          </button>
        </div>
        <FieldError error={errors.images} />
        {uploadError && <FieldError error={uploadError} />}

        <div className="mt-4 space-y-4">
          {images.map((img, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-4">
              <div className="flex flex-wrap items-start gap-4">
                {/* Preview */}
                <div className="relative h-20 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                  {img.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img.src} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                      No image
                    </div>
                  )}
                </div>

                <div className="min-w-[240px] flex-1 space-y-2">
                  <input
                    type="text" className="input font-mono text-xs"
                    placeholder="https://… or /cars/uploads/…"
                    value={img.src}
                    onChange={(e) => updateImage(i, { src: e.target.value })}
                    aria-label={`Image ${i + 1} URL`}
                  />
                  <div className="flex items-center gap-3">
                    <label className="btn-outline !py-1.5 cursor-pointer text-xs">
                      Upload file
                      <input
                        type="file" accept="image/*" className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) void uploadFile(i, file);
                        }}
                      />
                    </label>
                    {images.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        className="text-xs font-medium text-red-600 hover:underline"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <FieldError error={errors[`images.${i}.src`]} />
                </div>
              </div>

              {/* Alt text per language */}
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div>
                  <input
                    type="text" className="input text-xs" placeholder="Alt text (English)"
                    value={img.altEn} onChange={(e) => updateImage(i, { altEn: e.target.value })}
                    aria-label={`Image ${i + 1} alt text (English)`}
                  />
                  <FieldError error={errors[`images.${i}.altEn`]} />
                </div>
                <div>
                  <input
                    type="text" className="input text-xs" placeholder="Texte alternatif (Français)"
                    value={img.altFr} onChange={(e) => updateImage(i, { altFr: e.target.value })}
                    aria-label={`Image ${i + 1} alt text (French)`}
                  />
                  <FieldError error={errors[`images.${i}.altFr`]} />
                </div>
                <div>
                  <input
                    type="text" dir="rtl" className="input text-xs" placeholder="النص البديل (العربية)"
                    value={img.altAr} onChange={(e) => updateImage(i, { altAr: e.target.value })}
                    aria-label={`Image ${i + 1} alt text (Arabic)`}
                  />
                  <FieldError error={errors[`images.${i}.altAr`]} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ Flags -------------------------------- */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input name="available" type="checkbox" defaultChecked={car?.available ?? true} className="h-4 w-4 accent-primary-600" />
            Available for booking
          </label>
          <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <input name="featured" type="checkbox" defaultChecked={car?.featured ?? false} className="h-4 w-4 accent-primary-600" />
            Featured on homepage
          </label>
        </div>
      </section>

      {state.message && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {state.message}
        </p>
      )}

      <div className="flex items-center gap-3">
        <SubmitButton label={submitLabel} />
        <Link href="/admin/cars" className="btn-outline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
