import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { pick, pickList } from '@/i18n';
import { getAgencyBySlug } from '@/lib/tenant';
import { getCarBySlug } from '@/lib/cars';
import { formatPrice } from '@/lib/pricing';
import { BookOnWhatsApp } from '@/components/storefront/BookOnWhatsApp';

export const dynamic = 'force-dynamic';

const T = {
  en: { back: 'Back to fleet', perDay: '/day', tiers: 'Pricing', d13: '1–3 days', d47: '4–7 days', d8: '8+ days', specs: 'Details', seats: 'Seats', doors: 'Doors', trans: 'Transmission', fuel: 'Fuel', year: 'Year', highlights: 'Highlights' },
  fr: { back: 'Retour à la flotte', perDay: '/jour', tiers: 'Tarifs', d13: '1–3 jours', d47: '4–7 jours', d8: '8+ jours', specs: 'Détails', seats: 'Places', doors: 'Portes', trans: 'Boîte', fuel: 'Carburant', year: 'Année', highlights: 'Points forts' },
  ar: { back: 'العودة إلى الأسطول', perDay: '/يوم', tiers: 'الأسعار', d13: '1–3 أيام', d47: '4–7 أيام', d8: '8+ أيام', specs: 'التفاصيل', seats: 'المقاعد', doors: 'الأبواب', trans: 'ناقل الحركة', fuel: 'الوقود', year: 'السنة', highlights: 'المميزات' },
} as const;

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string; carSlug: string };
}): Promise<Metadata> {
  const agency = await getAgencyBySlug(params.slug);
  if (!agency) return {};
  const car = await getCarBySlug(agency.id, params.carSlug);
  if (!car) return {};
  return {
    title: { absolute: `${car.name} — ${agency.name}` },
    robots: { index: true, follow: true },
  };
}

export default async function StorefrontCarDetail({
  params,
}: {
  params: { locale: string; slug: string; carSlug: string };
}) {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const agency = await getAgencyBySlug(params.slug);
  if (!agency) notFound();
  const car = await getCarBySlug(agency.id, params.carSlug);
  if (!car) notFound();

  const t = T[locale];
  const cur = agency.defaultCurrency;
  const waNumber = (agency.phone ?? '').replace(/\D/g, '');
  const highlights = pickList(car.highlights, locale);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href={`/${locale}/${agency.slug}`} className="text-sm font-semibold text-primary-600 hover:underline">
        ← {t.back}
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
            {car.images[0] && (
              <Image src={car.images[0].src} alt={car.images[0].alt ? pick(car.images[0].alt, locale) : car.name} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" priority />
            )}
          </div>
          {car.images.length > 1 && (
            <div className="mt-3 grid grid-cols-4 gap-2">
              {car.images.slice(1, 5).map((img, i) => (
                <div key={i} className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
                  <Image src={img.src} alt="" fill sizes="120px" className="object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">{car.name}</h1>
          <p className="text-sm capitalize text-slate-400">{car.brand} · {car.category}</p>
          <p className="mt-3 text-slate-600">{pick(car.description, locale)}</p>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="text-sm font-bold text-slate-900">{t.tiers}</h2>
            <dl className="mt-2 space-y-1 text-sm text-slate-700">
              <div className="flex justify-between"><dt>{t.d13}</dt><dd className="font-semibold">{formatPrice(car.tieredPricing.days1to3, cur)}{t.perDay}</dd></div>
              <div className="flex justify-between"><dt>{t.d47}</dt><dd className="font-semibold">{formatPrice(car.tieredPricing.days4to7, cur)}{t.perDay}</dd></div>
              <div className="flex justify-between"><dt>{t.d8}</dt><dd className="font-semibold">{formatPrice(car.tieredPricing.days8plus, cur)}{t.perDay}</dd></div>
            </dl>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
            <div><dt className="text-slate-400">{t.seats}</dt><dd className="font-semibold text-slate-800">{car.seats}</dd></div>
            <div><dt className="text-slate-400">{t.doors}</dt><dd className="font-semibold text-slate-800">{car.doors}</dd></div>
            <div><dt className="text-slate-400">{t.trans}</dt><dd className="font-semibold capitalize text-slate-800">{car.transmission}</dd></div>
            <div><dt className="text-slate-400">{t.fuel}</dt><dd className="font-semibold capitalize text-slate-800">{car.fuel}</dd></div>
            <div><dt className="text-slate-400">{t.year}</dt><dd className="font-semibold text-slate-800">{car.year}</dd></div>
          </dl>

          {highlights.length > 0 && (
            <ul className="mt-4 space-y-1 text-sm text-slate-600">
              {highlights.map((h, i) => (
                <li key={i} className="flex items-start gap-2"><span className="text-emerald-500">✓</span>{h}</li>
              ))}
            </ul>
          )}

          <div className="mt-6">
            <BookOnWhatsApp
              slug={agency.slug}
              carName={car.name}
              waNumber={waNumber}
              location="storefront-detail"
              message={`Hello ${agency.name}, I'd like to book the ${car.name}. Is it available?`}
              className="w-full py-3 text-base"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
