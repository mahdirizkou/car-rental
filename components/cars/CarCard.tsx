import Image from 'next/image';
import Link from 'next/link';
import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, localizedPath } from '@/i18n';
import { formatPrice } from '@/lib/pricing';
import { BookCarButton } from '@/components/booking/BookCarButton';
import { UsersIcon, GearIcon, FuelIcon, LuggageIcon } from '@/components/ui/icons';

/**
 * A single car card for the fleet grid and related-cars rows. Shows the photo,
 * name, key specs, price/day, and a "Book on WhatsApp" button. The whole image
 * and title link to the localized detail page (internal linking for SEO).
 *
 * Desktop hover slowly pushes into the image and lifts the card; touch devices
 * get the same information with no hover dependency — the specs and both CTAs
 * are always visible.
 */
export function CarCard({
  car,
  locale,
  priority = false,
}: {
  car: Car;
  locale: Locale;
  priority?: boolean;
}) {
  const dict = getDictionary(locale);
  const detailUrl = localizedPath(locale, `/cars/${car.slug}`);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-500 ease-cinematic hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_24px_60px_-30px_rgba(8,12,20,0.45)]">
      {/* Image */}
      <Link href={detailUrl} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        <Image
          src={car.images[0].src}
          alt={pick(car.images[0].alt, locale)}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-[900ms] ease-cinematic group-hover:scale-[1.07]"
          priority={priority}
          loading={priority ? undefined : 'lazy'}
        />
        {/* Bottom scrim: keeps the badges readable on any photo. */}
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-ink-950/60 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <span className="absolute start-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-slate-700 backdrop-blur-sm">
          {dict.categories[car.category]}
        </span>
        {!car.available && (
          <span className="absolute end-3 top-3 rounded-full bg-ink-950/85 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-white">
            {dict.common.unavailable}
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-bold tracking-tight text-slate-900">
            <Link href={detailUrl} className="link-underline">
              {car.name}
            </Link>
          </h3>
          <div className="text-end">
            <p className="font-display text-lg font-bold leading-none text-slate-900">
              {formatPrice(car.pricePerDay, siteConfig.currency)}
            </p>
            <p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-slate-400">
              {dict.common.perDay}
            </p>
          </div>
        </div>

        {/* Key specs */}
        <ul className="mt-4 grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <li className="flex items-center gap-1.5">
            <UsersIcon className="h-4 w-4 text-slate-300" />
            {car.seats} {dict.common.seats}
          </li>
          <li className="flex items-center gap-1.5">
            <GearIcon className="h-4 w-4 text-slate-300" />
            {dict.transmission[car.transmission]}
          </li>
          <li className="flex items-center gap-1.5">
            <FuelIcon className="h-4 w-4 text-slate-300" />
            {dict.fuel[car.fuel]}
          </li>
          <li className="flex items-center gap-1.5">
            <LuggageIcon className="h-4 w-4 text-slate-300" />
            {car.luggage} {dict.common.bags}
          </li>
        </ul>

        {/* Actions */}
        <div className="mt-auto flex flex-col gap-2 pt-5">
          <BookCarButton
            car={car}
            locale={locale}
            className="btn-whatsapp w-full !py-3 text-sm"
            trackingLocation="car-card"
          />
          <Link href={detailUrl} className="btn-outline w-full !py-3 text-sm">
            {dict.common.viewDetails}
          </Link>
        </div>
      </div>
    </article>
  );
}
