'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, localizedPath } from '@/i18n';
import { formatPrice } from '@/lib/pricing';
import { BookCarButton } from '@/components/booking/BookCarButton';
import { Magnetic } from '@/components/motion/Magnetic';
import {
  UsersIcon,
  GearIcon,
  FuelIcon,
  LuggageIcon,
  ChevronRightIcon,
} from '@/components/ui/icons';

/**
 * ACT 2 & 3 — DESIRE, then EXPLORATION.
 *
 * A configurator-style showcase instead of a grid of identical cards: one
 * large vehicle holds the stage, and selecting another car cross-fades the
 * image while the name, specs and price update underneath.
 *
 * Interaction model:
 *   • Desktop — hovering a name previews it, clicking selects it.
 *   • Touch   — tapping selects (no hover dependency), and the selector is a
 *               horizontally scrollable rail so it stays thumb-friendly.
 * Every car keeps its link to the detail page and its existing WhatsApp
 * booking button, so nothing about the booking flow changes.
 */
export function FleetShowcase({ cars, locale }: { cars: Car[]; locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.showcase;
  const [active, setActive] = useState(0);

  if (cars.length === 0) return null;

  const car = cars[Math.min(active, cars.length - 1)];
  const detailUrl = localizedPath(locale, `/cars/${car.slug}`);

  const specs = [
    { icon: UsersIcon, value: `${car.seats} ${dict.common.seats}` },
    { icon: GearIcon, value: dict.transmission[car.transmission] },
    { icon: FuelIcon, value: dict.fuel[car.fuel] },
    { icon: LuggageIcon, value: `${car.luggage} ${dict.common.bags}` },
  ];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_22rem] lg:items-end lg:gap-14">
      {/* ---------------- Stage: the car itself ---------------- */}
      <div className="order-1">
        <div className="relative aspect-[16/11] w-full overflow-hidden rounded-3xl bg-ink-800 sm:aspect-[16/9]">
          {cars.map((c, i) => (
            <Image
              key={c.id}
              src={c.images[0].src}
              alt={pick(c.images[0].alt, locale)}
              fill
              sizes="(max-width: 1024px) 100vw, 62vw"
              priority={i === 0}
              loading={i === 0 ? undefined : 'lazy'}
              className={`object-cover transition-all duration-[1100ms] ease-cinematic ${
                i === active ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
              }`}
            />
          ))}

          {/* Legibility scrim + the car's identity, sitting on the image */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-5 sm:p-8">
            <div>
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-white/60">
                {car.brand} · {dict.categories[car.category]}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-4xl">
                <Link href={detailUrl} className="link-underline">
                  {car.name}
                </Link>
              </h3>
            </div>
            <div className="text-end">
              <p className="font-display text-2xl font-bold leading-none text-white sm:text-3xl">
                {formatPrice(car.pricePerDay, siteConfig.currency)}
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.18em] text-white/65">
                {dict.common.perDay}
              </p>
            </div>
          </div>
        </div>

        {/* Specs + actions for the car on stage */}
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-7 gap-y-3">
            {specs.map((spec) => (
              <li key={spec.value} className="flex items-center gap-2 text-sm text-white/70">
                <spec.icon className="h-4 w-4 text-white/60" />
                {spec.value}
              </li>
            ))}
          </ul>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Magnetic>
              <BookCarButton
                car={car}
                locale={locale}
                className="btn-whatsapp w-full px-6 sm:w-auto"
                trackingLocation="home-showcase"
              />
            </Magnetic>
            <Link href={detailUrl} className="btn-ghost-light group w-full sm:w-auto">
              {dict.common.viewDetails}
              <ChevronRightIcon className="rtl-flip h-4 w-4 transition-transform duration-300 ease-cinematic group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>

      {/* ---------------- Selector: the rest of the fleet ---------------- */}
      <div className="order-2">
        <ul
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0"
          aria-label={t.selectAria}
        >
          {cars.map((c, i) => {
            const isActive = i === active;
            return (
              <li
                key={c.id}
                className="w-56 flex-shrink-0 snap-start lg:w-auto lg:border-t lg:border-white/10 lg:first:border-t-0"
              >
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className={`group flex w-full items-center gap-4 rounded-2xl p-3 text-start transition-colors duration-500 ease-cinematic lg:rounded-none lg:px-2 lg:py-4 ${
                    isActive ? 'bg-white/[0.07] lg:bg-transparent' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <span
                    className={`relative h-14 w-20 flex-shrink-0 overflow-hidden rounded-xl transition-all duration-500 ease-cinematic ${
                      isActive ? 'opacity-100 ring-1 ring-white/40' : 'opacity-50 group-hover:opacity-90'
                    }`}
                  >
                    <Image
                      src={c.images[0].src}
                      alt=""
                      fill
                      sizes="80px"
                      aria-hidden="true"
                      className="object-cover transition-transform duration-700 ease-cinematic group-hover:scale-110"
                    />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate font-display text-sm font-semibold tracking-tight transition-colors duration-300 ${
                        isActive ? 'text-white' : 'text-white/60'
                      }`}
                    >
                      {c.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-white/60">
                      {formatPrice(c.pricePerDay, siteConfig.currency)}
                      {dict.common.perDayShort}
                    </span>
                  </span>

                  {/* Active marker — a thin accent bar, not a badge */}
                  <span
                    aria-hidden="true"
                    className={`hidden h-8 w-0.5 origin-center bg-primary-500 transition-transform duration-500 ease-cinematic lg:block ${
                      isActive ? 'scale-y-100' : 'scale-y-0'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>

        <Link
          href={localizedPath(locale, '/cars')}
          className="link-underline mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white/70 transition-colors hover:text-white"
        >
          {t.viewAll}
          <ChevronRightIcon className="rtl-flip h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
