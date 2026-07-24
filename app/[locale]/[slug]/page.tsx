import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { pick } from '@/i18n';
import { getAgencyBySlug } from '@/lib/tenant';
import { getAllCars } from '@/lib/cars';
import { formatPrice } from '@/lib/pricing';
import { BookOnWhatsApp } from '@/components/storefront/BookOnWhatsApp';

export const dynamic = 'force-dynamic';

const T = {
  en: { fleet: 'Our fleet', from: 'from', perDay: '/day', view: 'View & book', empty: 'No cars available right now — check back soon.', seats: 'seats' },
  fr: { fleet: 'Notre flotte', from: 'à partir de', perDay: '/jour', view: 'Voir & réserver', empty: 'Aucune voiture disponible pour le moment.', seats: 'places' },
  ar: { fleet: 'أسطولنا', from: 'ابتداءً من', perDay: '/يوم', view: 'عرض وحجز', empty: 'لا توجد سيارات متاحة حالياً.', seats: 'مقاعد' },
} as const;

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  const agency = await getAgencyBySlug(params.slug);
  if (!agency) return {};
  const place = [agency.city, agency.country].filter(Boolean).join(', ');
  return {
    // absolute → don't inherit the platform "| <brand>" title template.
    title: { absolute: `${agency.name}${place ? ` — Car rental in ${place}` : ' — Car rental'}` },
    robots: { index: true, follow: true },
  };
}

export default async function StorefrontHome({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const agency = await getAgencyBySlug(params.slug);
  if (!agency) notFound();

  const t = T[locale];
  const cars = await getAllCars(agency.id, true);
  const waNumber = (agency.phone ?? '').replace(/\D/g, '');
  const place = [agency.city, agency.country].filter(Boolean).join(', ');

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">{agency.name}</h1>
        {place && <p className="mt-1 text-slate-500">{place}</p>}
      </header>

      <h2 className="mb-4 text-lg font-bold text-slate-900">{t.fleet}</h2>

      {cars.length === 0 ? (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          {t.empty}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <article key={car.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <Link href={`/${locale}/${agency.slug}/cars/${car.slug}`} className="block">
                <div className="relative aspect-[16/10] bg-slate-100">
                  {car.images[0] && (
                    <Image src={car.images[0].src} alt={car.name} fill sizes="(max-width:640px) 100vw, 33vw" className="object-cover" />
                  )}
                </div>
              </Link>
              <div className="p-4">
                <h3 className="font-bold text-slate-900">{car.name}</h3>
                <p className="text-xs capitalize text-slate-400">
                  {car.category} · {car.seats} {t.seats}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {t.from}{' '}
                  <span className="font-bold text-slate-900">
                    {formatPrice(car.pricePerDay, agency.defaultCurrency)}
                  </span>
                  {t.perDay}
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <Link
                    href={`/${locale}/${agency.slug}/cars/${car.slug}`}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {t.view}
                  </Link>
                  <BookOnWhatsApp
                    slug={agency.slug}
                    carName={car.name}
                    waNumber={waNumber}
                    location="storefront-card"
                    message={`Hello ${agency.name}, I'm interested in renting the ${car.name}. Is it available?`}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
