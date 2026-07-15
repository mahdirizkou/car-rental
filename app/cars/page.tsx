import type { Metadata } from 'next';
import { Suspense } from 'react';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { getAllCars } from '@/data/cars';
import { FleetBrowser } from '@/components/cars/FleetBrowser';
import { SkeletonGrid } from '@/components/cars/SkeletonCard';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = buildMetadata({
  title: `Our Fleet — Cars for Rent in ${siteConfig.city} | ${siteConfig.brand}`,
  description: `Browse our full fleet of rental cars in ${siteConfig.city}: economy, SUV, luxury and vans. Filter by price, transmission & fuel. Book any car on WhatsApp.`,
  path: '/cars',
});

export default function CarsPage() {
  const cars = getAllCars();

  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Our Fleet' }]} />

      <section className="container-page pb-16">
        <header className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Rent a car in {siteConfig.city}
          </h1>
          <p className="mt-3 text-slate-500">
            Choose from {cars.length} well-maintained vehicles. Filter to find
            your perfect match, then book in seconds on WhatsApp — insurance and
            free delivery included.
          </p>
        </header>

        {/* useSearchParams needs a Suspense boundary for static rendering. */}
        <Suspense fallback={<SkeletonGrid count={6} />}>
          <FleetBrowser cars={cars} />
        </Suspense>
      </section>
    </>
  );
}
