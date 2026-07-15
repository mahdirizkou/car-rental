'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import type { Car, CarCategory, Transmission, FuelType } from '@/types';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { CarCard } from '@/components/cars/CarCard';
import { SkeletonGrid } from '@/components/cars/SkeletonCard';

const CATEGORIES: { value: CarCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'economy', label: 'Economy' },
  { value: 'suv', label: 'SUV' },
  { value: 'luxury', label: 'Luxury' },
  { value: 'van', label: 'Van' },
];

const TRANSMISSIONS: { value: Transmission | 'all'; label: string }[] = [
  { value: 'all', label: 'Any transmission' },
  { value: 'automatic', label: 'Automatic' },
  { value: 'manual', label: 'Manual' },
];

const FUELS: { value: FuelType | 'all'; label: string }[] = [
  { value: 'all', label: 'Any fuel' },
  { value: 'petrol', label: 'Petrol' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hybrid', label: 'Hybrid' },
  { value: 'electric', label: 'Electric' },
];

/**
 * Client-side filterable fleet grid. Receives the full car list from the server
 * (so the initial HTML is SEO-friendly) and filters it in the browser. Shows
 * skeleton loaders briefly whenever filters change, for a polished feel.
 */
export function FleetBrowser({ cars }: { cars: Car[] }) {
  const searchParams = useSearchParams();
  const initialCategory =
    (searchParams.get('category') as CarCategory | null) ?? 'all';

  const maxCarPrice = useMemo(
    () => Math.max(...cars.map((c) => c.pricePerDay)),
    [cars],
  );

  const [category, setCategory] = useState<CarCategory | 'all'>(initialCategory);
  const [transmission, setTransmission] = useState<Transmission | 'all'>('all');
  const [fuel, setFuel] = useState<FuelType | 'all'>('all');
  const [maxPrice, setMaxPrice] = useState<number>(maxCarPrice);
  const [loading, setLoading] = useState(false);

  // Show a short skeleton flash whenever any filter changes.
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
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

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">
      {/* Filters */}
      <aside aria-label="Filter cars">
        <div className="sticky top-24 space-y-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Filters</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-primary-600 hover:underline"
            >
              Reset
            </button>
          </div>

          {/* Category (button group) */}
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-slate-700">
              Category
            </legend>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={category === c.value}
                  onClick={() => setCategory(c.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    category === c.value
                      ? 'bg-primary-600 text-white'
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
            <label
              htmlFor="filter-transmission"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Transmission
            </label>
            <select
              id="filter-transmission"
              className="input"
              value={transmission}
              onChange={(e) =>
                setTransmission(e.target.value as Transmission | 'all')
              }
            >
              {TRANSMISSIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {/* Fuel */}
          <div>
            <label
              htmlFor="filter-fuel"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Fuel type
            </label>
            <select
              id="filter-fuel"
              className="input"
              value={fuel}
              onChange={(e) => setFuel(e.target.value as FuelType | 'all')}
            >
              {FUELS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>

          {/* Price range */}
          <div>
            <label
              htmlFor="filter-price"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Max price:{' '}
              <span className="font-bold text-primary-600">
                {formatPrice(maxPrice, siteConfig.currency)}
              </span>
              /day
            </label>
            <input
              id="filter-price"
              type="range"
              min={0}
              max={maxCarPrice}
              step={50}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-primary-600"
            />
          </div>
        </div>
      </aside>

      {/* Results */}
      <div>
        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          {loading
            ? 'Updating results…'
            : `${filtered.length} ${filtered.length === 1 ? 'car' : 'cars'} available`}
        </p>

        {loading ? (
          <SkeletonGrid count={6} />
        ) : filtered.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center">
            <p className="text-lg font-semibold text-slate-700">
              No cars match your filters
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try widening your search or resetting the filters.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="btn-primary mt-4"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
