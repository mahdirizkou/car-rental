import Link from 'next/link';
import { getFeaturedCars } from '@/lib/cars';
import { getDefaultAgencyId } from '@/lib/tenant';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath } from '@/i18n';
import { CarCard } from '@/components/cars/CarCard';

/**
 * Homepage "Featured cars" section. Pulls cars flagged `featured: true` from
 * data/cars.ts. The first card is priority-loaded for better LCP.
 */
export async function FeaturedCars({ locale }: { locale: Locale }) {
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const cars = await getFeaturedCars(await getDefaultAgencyId());
  if (cars.length === 0) return null;
  const t = getDictionary(locale);

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="heading-2">{t.featured.heading}</h2>
            <p className="mt-2 text-slate-500">{t.featured.subtitle}</p>
          </div>
          <Link href={localizedPath(locale, '/cars')} className="btn-outline">
            {t.common.viewAllCars}
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car, i) => (
            <CarCard key={car.id} car={car} locale={locale} priority={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
