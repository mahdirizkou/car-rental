import type { Metadata } from 'next';
import { Suspense } from 'react';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { getAllCars } from '@/lib/cars';
import { getDefaultAgencyId } from '@/lib/tenant';
import { FleetBrowser } from '@/components/cars/FleetBrowser';
import { SkeletonGrid } from '@/components/cars/SkeletonCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.fleetTitle, vars),
    description: format(meta.fleetDesc, vars),
    locale,
    path: '/cars',
  });
}

/** Re-generate this page periodically; admin changes also revalidate it instantly. */
export const revalidate = 300;

export default async function CarsPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const cars = await getAllCars(await getDefaultAgencyId());

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.fleet },
        ]}
      />

      <section className="container-page pb-16">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {format(dict.fleet.title, { city: siteConfig.city })}
          </h1>
          <p className="mt-3 text-slate-500">
            {format(dict.fleet.subtitle, { count: cars.length })}
          </p>
        </header>

        <Suspense fallback={<SkeletonGrid count={6} />}>
          <FleetBrowser cars={cars} locale={locale} />
        </Suspense>
      </section>
    </>
  );
}
