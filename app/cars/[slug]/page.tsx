import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { buildMetadata, carMetaTitle } from '@/lib/seo';
import { getAllCars, getCarBySlug, getRelatedCars } from '@/data/cars';
import { formatPrice } from '@/lib/pricing';
import { CarGallery } from '@/components/cars/CarGallery';
import { CarCard } from '@/components/cars/CarCard';
import { BookCarButton } from '@/components/booking/BookCarButton';
import { StickyBookBar } from '@/components/booking/StickyBookBar';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { TrustBadges } from '@/components/ui/TrustBadges';
import { JsonLd } from '@/components/seo/JsonLd';
import { carSchema } from '@/lib/jsonld';
import {
  UsersIcon,
  DoorIcon,
  GearIcon,
  FuelIcon,
  LuggageIcon,
  SnowflakeIcon,
  CalendarIcon,
  CheckIcon,
} from '@/components/ui/icons';

/** Pre-render every car page at build time (SSG) for fast, SEO-friendly pages. */
export function generateStaticParams() {
  return getAllCars().map((car) => ({ slug: car.slug }));
}

/** Per-car metadata from the title template + car-specific OG image. */
export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const car = getCarBySlug(params.slug);
  if (!car) return {};

  return buildMetadata({
    title: carMetaTitle(car.name, car.pricePerDay),
    description: `Rent the ${car.name} in ${siteConfig.city} from ${car.pricePerDay} ${siteConfig.currency}/day. ${car.seats} seats, ${car.transmission}, ${car.fuel}. Full insurance & free delivery. Book on WhatsApp.`.slice(
      0,
      155,
    ),
    path: `/cars/${car.slug}`,
    image: car.images[0].src,
  });
}

const categoryLabels: Record<string, string> = {
  economy: 'Economy',
  suv: 'SUV',
  luxury: 'Luxury',
  van: 'Van',
};

export default function CarDetailPage({ params }: { params: { slug: string } }) {
  const car = getCarBySlug(params.slug);
  if (!car) notFound();

  const related = getRelatedCars(car.slug);
  const c = siteConfig.rentalConditions;

  const specs = [
    { icon: UsersIcon, label: 'Seats', value: `${car.seats}` },
    { icon: DoorIcon, label: 'Doors', value: `${car.doors}` },
    { icon: GearIcon, label: 'Transmission', value: car.transmission },
    { icon: FuelIcon, label: 'Fuel', value: car.fuel },
    { icon: LuggageIcon, label: 'Luggage', value: `${car.luggage} bags` },
    { icon: SnowflakeIcon, label: 'Air conditioning', value: car.ac ? 'Yes' : 'No' },
    { icon: CalendarIcon, label: 'Year', value: `${car.year}` },
  ];

  const tiers = [
    { label: '1–3 days', price: car.tieredPricing.days1to3 },
    { label: '4–7 days', price: car.tieredPricing.days4to7 },
    { label: '8+ days', price: car.tieredPricing.days8plus },
  ];

  return (
    <>
      {/* Product + Offer structured data */}
      <JsonLd data={carSchema(car)} />

      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Our Fleet', href: '/cars' },
          { name: car.name },
        ]}
      />

      <div className="container-page pb-28 lg:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
          {/* LEFT: gallery + details */}
          <div>
            <CarGallery images={car.images} carName={car.name} />

            <div className="mt-8">
              <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                {categoryLabels[car.category]} · {car.brand}
              </span>
              {/* Single H1 for the page */}
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Rent {car.name} in {siteConfig.city}
              </h1>
              <p className="mt-3 leading-relaxed text-slate-600">
                {car.description}
              </p>

              {/* Highlights */}
              {car.highlights.length > 0 && (
                <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {car.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-whatsapp-light" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Specs table */}
            <section className="mt-10">
              <h2 className="heading-2 text-xl">Specifications</h2>
              <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
                {specs.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 bg-white p-4">
                    <s.icon className="h-5 w-5 text-primary-600" />
                    <div>
                      <dt className="text-xs text-slate-400">{s.label}</dt>
                      <dd className="text-sm font-semibold capitalize text-slate-800">
                        {s.value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            {/* Rental conditions */}
            <section className="mt-10">
              <h2 className="heading-2 text-xl">Rental conditions</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                <ConditionRow label="Minimum age">{c.minAge} years old</ConditionRow>
                <ConditionRow label="Driving licence">
                  Held for at least {c.minLicenseYears} year
                  {c.minLicenseYears > 1 ? 's' : ''}
                </ConditionRow>
                <ConditionRow label="Security deposit">
                  {formatPrice(c.deposit, siteConfig.currency)} (refundable)
                </ConditionRow>
                <ConditionRow label="Mileage">{c.mileagePolicy}</ConditionRow>
                <ConditionRow label="Fuel policy">{c.fuelPolicy}</ConditionRow>
              </ul>
            </section>
          </div>

          {/* RIGHT: sticky booking sidebar (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <p className="text-sm text-slate-500">From</p>
                <p className="text-3xl font-extrabold text-primary-600">
                  {formatPrice(car.pricePerDay, siteConfig.currency)}
                  <span className="text-base font-medium text-slate-400"> / day</span>
                </p>
              </div>

              {/* Tiered pricing */}
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  The longer you rent, the less you pay
                </p>
                <ul className="space-y-1.5 text-sm">
                  {tiers.map((t) => (
                    <li key={t.label} className="flex justify-between">
                      <span className="text-slate-600">{t.label}</span>
                      <span className="font-semibold text-slate-900">
                        {formatPrice(t.price, siteConfig.currency)}/day
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <BookCarButton
                car={car}
                label="Book this car on WhatsApp"
                className="btn-whatsapp w-full justify-center text-base"
                trackingLocation="detail-sidebar"
              />
              <p className="text-center text-xs text-slate-400">
                Insurance included · Free cancellation
              </p>
            </div>
          </aside>
        </div>

        {/* Trust badges */}
        <div className="mt-14">
          <TrustBadges />
        </div>

        {/* Related cars (internal linking) */}
        {related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between">
              <h2 className="heading-2 text-2xl">Similar cars you might like</h2>
              <Link href="/cars" className="hidden text-sm font-semibold text-primary-600 hover:underline sm:block">
                View all
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rc) => (
                <CarCard key={rc.id} car={rc} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile CTA */}
      <StickyBookBar car={car} />
    </>
  );
}

function ConditionRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-100 bg-white p-3">
      <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-600" />
      <span>
        <span className="font-semibold text-slate-900">{label}:</span> {children}
      </span>
    </li>
  );
}
