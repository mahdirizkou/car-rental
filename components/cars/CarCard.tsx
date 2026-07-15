import Image from 'next/image';
import Link from 'next/link';
import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { BookCarButton } from '@/components/booking/BookCarButton';
import { UsersIcon, GearIcon, FuelIcon, LuggageIcon } from '@/components/ui/icons';

const categoryLabels: Record<Car['category'], string> = {
  economy: 'Economy',
  suv: 'SUV',
  luxury: 'Luxury',
  van: 'Van',
};

/**
 * A single car card for the fleet grid and featured section. Shows the photo,
 * name, key specs, price/day, and a "Book on WhatsApp" button. The whole card
 * (except the button) links to the detail page for internal linking + SEO.
 */
export function CarCard({ car, priority = false }: { car: Car; priority?: boolean }) {
  const detailUrl = `/cars/${car.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
      {/* Image */}
      <Link href={detailUrl} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        <Image
          src={car.images[0].src}
          alt={car.images[0].alt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          priority={priority}
          loading={priority ? undefined : 'lazy'}
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm">
          {categoryLabels[car.category]}
        </span>
        {!car.available && (
          <span className="absolute right-3 top-3 rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white">
            Unavailable
          </span>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900">
            <Link href={detailUrl} className="hover:text-primary-600">
              {car.name}
            </Link>
          </h3>
          <div className="text-right">
            <p className="text-lg font-extrabold leading-none text-primary-600">
              {formatPrice(car.pricePerDay, siteConfig.currency)}
            </p>
            <p className="text-xs text-slate-400">per day</p>
          </div>
        </div>

        {/* Key specs */}
        <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
          <li className="flex items-center gap-1.5">
            <UsersIcon className="h-4 w-4 text-slate-400" />
            {car.seats} seats
          </li>
          <li className="flex items-center gap-1.5 capitalize">
            <GearIcon className="h-4 w-4 text-slate-400" />
            {car.transmission}
          </li>
          <li className="flex items-center gap-1.5 capitalize">
            <FuelIcon className="h-4 w-4 text-slate-400" />
            {car.fuel}
          </li>
          <li className="flex items-center gap-1.5">
            <LuggageIcon className="h-4 w-4 text-slate-400" />
            {car.luggage} bags
          </li>
        </ul>

        {/* Actions */}
        <div className="mt-4 flex flex-col gap-2 pt-2">
          <BookCarButton
            car={car}
            className="btn-whatsapp w-full !py-2.5 text-sm"
            trackingLocation="car-card"
          />
          <Link
            href={detailUrl}
            className="btn-outline w-full !py-2.5 text-sm"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
