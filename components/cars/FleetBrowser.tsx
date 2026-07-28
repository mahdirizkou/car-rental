'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Car, CarCategory, Transmission, FuelType } from '@/types';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format } from '@/i18n';
import { formatPrice } from '@/lib/pricing';
import { CarCard } from '@/components/cars/CarCard';
import { SkeletonGrid } from '@/components/cars/SkeletonCard';

/**
 * Client-side filterable fleet grid. Receives the full car list from the server
 * (so the initial HTML is SEO-friendly) and filters it in the browser. Shows
 * skeleton loaders briefly whenever filters change, for a polished feel.
 */
export function FleetBrowser({ cars, locale }: { cars: Car[]; locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.fleet;
  const searchParams = useSearchParams();
  const initialCategory =
    (searchParams.get('category') as CarCategory | null) ?? 'all';

  const categoryOptions: { value: CarCategory | 'all'; label: string }[] = [
    { value: 'all', label: dict.categories.all },
    { value: 'economy', label: dict.categories.economy },
    { value: 'suv', label: dict.categories.suv },
    { value: 'luxury', label: dict.categories.luxury },
    { value: 'van', label: dict.categories.van },
  ];
  const transmissionOptions: { value: Transmission | 'all'; label: string }[] = [
    { value: 'all', label: dict.transmission.any },
    { value: 'automatic', label: dict.transmission.automatic },
    { value: 'manual', label: dict.transmission.manual },
  ];
  const fuelOptions: { value: FuelType | 'all'; label: string }[] = [
    { value: 'all', label: dict.fuel.any },
    { value: 'petrol', label: dict.fuel.petrol },
    { value: 'diesel', label: dict.fuel.diesel },
    { value: 'hybrid', label: dict.fuel.hybrid },
    { value: 'electric', label: dict.fuel.electric },
  ];

  const maxCarPrice = useMemo(
    () => Math.max(...cars.map((c) => c.pricePerDay)),
    [cars],
  );

  const [category, setCategory] = useState<CarCategory | 'all'>(initialCategory);
  const [transmission, setTransmission] = useState<Transmission | 'all'>('all');
  const [fuel, setFuel] = useState<FuelType | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(maxCarPrice);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(timer);
  }, [category, transmission, fuel, maxPrice]);

  const filtered = useMemo(
    () =>
      cars.filter(
        (c) =>
          (category === 'all' || c.category === category) &&
          (transmission === 'all' || c.transmission === transmission) &&
          (fuel === 'all' || c.fuel === fuel) &&
          c.pricePerDay <= maxPrice,
      ),
    [cars, category, transmission, fuel, maxPrice],
  );

  const resetFilters = () => {
    setCategory('all');
    setTransmission('all');
    setFuel('all');
    setMaxPrice(maxCarPrice);
  };

  const countLabel = format(
    filtered.length === 1 ? t.carAvailable : t.carsAvailable,
    { count: filtered.length },
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
      {/* Filters */}
      <aside aria-label={t.filters}>
        <div className="sticky top-24 space-y-7 rounded-3xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.16em] text-slate-900">
              {t.filters}
            </h2>
            <button
              type="button"
              onClick={resetFilters}
              className="link-underline text-xs font-medium text-primary-600"
            >
              {dict.common.reset}
            </button>
          </div>

          {/* Category */}
          <fieldset>
            <legend className="mb-2.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t.category}
            </legend>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={category === c.value}
                  onClick={() => setCategory(c.value)}
                  className={`rounded-full px-3.5 py-2 text-xs font-medium transition-all duration-300 ease-cinematic ${
                    category === c.value
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </fieldset>

          {/* Transmission */}
          <div>
            <label htmlFor="filter-transmission" className="mb-2 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t.transmission}
            </label>
            <select
              id="filter-transmission"
              className="input"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value as Transmission | 'all')}
            >
              {transmissionOptions.map((tr) => (
                <option key={tr.value} value={tr.value}>
                  {tr.label}
                </option>
              ))}
            </select>
          </div>

          {/* Fuel */}
          <div>
            <label htmlFor="filter-fuel" className="mb-2 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t.fuel}
            </label>
            <select
              id="filter-fuel"
              className="input"
              value={fuel}
              onChange={(e) => setFuel(e.target.value as FuelType | 'all')}
            >
              {fuelOptions.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price range */}
          <div>
            <label htmlFor="filter-price" className="mb-2 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {t.maxPrice}:{' '}
              <span className="font-bold text-primary-600">
                {formatPrice(maxPrice, siteConfig.currency)}
              </span>
              {dict.common.perDayShort}
            </label>
            <input
              id="filter-price"
              type="range"
              min={0}
              max={maxCarPrice}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>
        </div>
      </aside>

      {/* Results */}
      <div>
        <p className="mb-5 text-xs uppercase tracking-[0.16em] text-slate-400" aria-live="polite">
          {loading ? t.updating : countLabel}
        </p>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((car) => (
              <CarCard key={car.id} car={car} locale={locale} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 p-14 text-center">
            <p className="font-display text-lg font-semibold text-slate-900">{t.noMatchTitle}</p>
            <p className="mt-1 text-sm text-slate-500">{t.noMatchText}</p>
            <button type="button" onClick={resetFilters} className="btn-primary mt-4">
              {t.resetFilters}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
