import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { locales, isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, pickList, format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { getAllCars, getCarBySlug, getRelatedCars } from '@/lib/cars';
import { getUnavailableRanges } from '@/lib/availability';
import { getDefaultAgencyId } from '@/lib/tenant';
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

/** Re-generate periodically; admin changes also revalidate instantly. */
export const revalidate = 300;

/** Pre-render every car page in every language (SSG). */
export async function generateStaticParams() {
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const cars = await getAllCars(await getDefaultAgencyId());
  return locales.flatMap((locale) =>
    cars.map((car) => ({ locale, slug: car.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const car = await getCarBySlug(await getDefaultAgencyId(), params.slug);
  if (!car) return {};
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const dict = getDictionary(locale);
  const title = `${format(dict.carDetail.title, { name: car.name, city: siteConfig.city })} — ${dict.common.from} ${car.pricePerDay} ${siteConfig.currency} | ${siteConfig.brand}`;

  return buildMetadata({
    title,
    description: `${pick(car.description, locale)}`.slice(0, 155),
    locale,
    path: `/cars/${car.slug}`,
    image: car.images[0].src,
  });
}

export default async function CarDetailPage({
  params,
}: {
  params: { locale: Locale; slug: string };
}) {
  const { locale, slug } = params;
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const agencyId = await getDefaultAgencyId();
  const car = await getCarBySlug(agencyId, slug);
  if (!car) notFound();

  const dict = getDictionary(locale);
  const t = dict.carDetail;
  const [related, busyRanges] = await Promise.all([
    getRelatedCars(agencyId, car.slug),
    getUnavailableRanges(agencyId, car.id),
  ]);
  const c = siteConfig.rentalConditions;

  // Localized date formatting for the availability list (matches the blog).
  const dateLocale: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-MA' };
  const fmtDate = (d: Date) =>
    d.toLocaleDateString(dateLocale[locale], {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

  const specs = [
    { icon: UsersIcon, label: t.seats, value: `${car.seats}` },
    { icon: DoorIcon, label: t.doors, value: `${car.doors}` },
    { icon: GearIcon, label: t.transmission, value: dict.transmission[car.transmission] },
    { icon: FuelIcon, label: t.fuel, value: dict.fuel[car.fuel] },
    { icon: LuggageIcon, label: t.luggage, value: `${car.luggage} ${dict.common.bags}` },
    { icon: SnowflakeIcon, label: t.ac, value: car.ac ? dict.common.yes : dict.common.no },
    { icon: CalendarIcon, label: t.year, value: `${car.year}` },
  ];

  const tiers = [
    { label: t.tier1, price: car.tieredPricing.days1to3 },
    { label: t.tier2, price: car.tieredPricing.days4to7 },
    { label: t.tier3, price: car.tieredPricing.days8plus },
  ];

  return (
    <>
      <JsonLd data={carSchema(car, locale)} />

      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.fleet, href: localizedPath(locale, '/cars') },
          { name: car.name },
        ]}
      />

      <div className="container-page pb-28 lg:pb-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.6fr_1fr]">
          {/* LEFT: gallery + details */}
          <div>
            <CarGallery images={car.images} carName={car.name} locale={locale} />

            <div className="mt-8">
              <span className="inline-flex rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
                {dict.categories[car.category]} · {car.brand}
              </span>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {format(t.title, { name: car.name, city: siteConfig.city })}
              </h1>
              <p className="mt-3 leading-relaxed text-slate-600">{pick(car.description, locale)}</p>

              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {pickList(car.highlights, locale).map((h) => (
                  <li key={h} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-whatsapp-light" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>

            {/* Specs table */}
            <section className="mt-10">
              <h2 className="heading-2 text-xl">{t.specifications}</h2>
              <dl className="mt-4 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
                {specs.map((s) => (
                  <div key={s.label} className="flex items-center gap-3 bg-white p-4">
                    <s.icon className="h-5 w-5 text-primary-600" />
                    <div>
                      <dt className="text-xs text-slate-400">{s.label}</dt>
                      <dd className="text-sm font-semibold text-slate-800">{s.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            </section>

            {/* Rental conditions */}
            <section className="mt-10">
              <h2 className="heading-2 text-xl">{t.rentalConditions}</h2>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                <ConditionRow label={t.minAge}>{format(t.minAgeValue, { age: c.minAge })}</ConditionRow>
                <ConditionRow label={t.licence}>{format(t.licenceValue, { years: c.minLicenseYears })}</ConditionRow>
                <ConditionRow label={t.deposit}>
                  {format(t.depositValue, { amount: formatPrice(c.deposit, siteConfig.currency) })}
                </ConditionRow>
                <ConditionRow label={t.mileage}>{pick(c.mileagePolicy, locale)}</ConditionRow>
                <ConditionRow label={t.fuelPolicy}>{pick(c.fuelPolicy, locale)}</ConditionRow>
              </ul>
            </section>

            {/* Availability — upcoming booked date ranges (from the database) */}
            <section className="mt-10">
              <h2 className="heading-2 flex items-center gap-2 text-xl">
                <CalendarIcon className="h-5 w-5 text-primary-600" />
                {t.availabilityHeading}
              </h2>
              {busyRanges.length === 0 ? (
                <p className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  <CheckIcon className="h-4 w-4 flex-shrink-0" />
                  {t.availabilityAllFree}
                </p>
              ) : (
                <div className="mt-3 rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-sm text-slate-500">{t.availabilityBusyIntro}</p>
                  <ul className="mt-2 space-y-1.5">
                    {busyRanges.map((range, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="h-2 w-2 flex-shrink-0 rounded-full bg-red-400" aria-hidden="true" />
                        <span className="tabular-nums" dir="ltr">
                          {fmtDate(range.startDate)} → {fmtDate(range.endDate)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: sticky booking sidebar (desktop) */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div>
                <p className="text-sm text-slate-500">{dict.common.from}</p>
                <p className="text-3xl font-extrabold text-primary-600">
                  {formatPrice(car.pricePerDay, siteConfig.currency)}
                  <span className="text-base font-medium text-slate-400"> {dict.common.perDayShort}</span>
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{t.tieredHeading}</p>
                <ul className="space-y-1.5 text-sm">
                  {tiers.map((tier) => (
                    <li key={tier.label} className="flex justify-between">
                      <span className="text-slate-600">{tier.label}</span>
                      <span className="font-semibold text-slate-900">
                        {formatPrice(tier.price, siteConfig.currency)}{dict.common.perDayShort}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <BookCarButton
                car={car}
                locale={locale}
                label={t.bookThisCar}
                className="btn-whatsapp w-full justify-center text-base"
                trackingLocation="detail-sidebar"
              />
              <p className="text-center text-xs text-slate-400">{t.included}</p>
            </div>
          </aside>
        </div>

        {/* Trust badges */}
        <div className="mt-14">
          <TrustBadges locale={locale} />
        </div>

        {/* Related cars (internal linking) */}
        {related.length > 0 && (
          <section className="mt-16">
            <div className="flex items-end justify-between">
              <h2 className="heading-2 text-2xl">{t.similar}</h2>
              <Link href={localizedPath(locale, '/cars')} className="hidden text-sm font-semibold text-primary-600 hover:underline sm:block">
                {dict.common.viewAll}
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((rc) => (
                <CarCard key={rc.id} car={rc} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>

      <StickyBookBar car={car} locale={locale} />
    </>
  );
}

function ConditionRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-100 bg-white p-3">
      <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-600" />
      <span>
        <span className="font-semibold text-slate-900">{label}:</span> {children}
      </span>
    </li>
  );
}
