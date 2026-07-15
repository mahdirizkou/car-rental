import Link from 'next/link';
import { getFeaturedCars } from '@/data/cars';
import { CarCard } from '@/components/cars/CarCard';

/**
 * Custom 404 page. Instead of a dead end, it points visitors back to the
 * fleet and other key pages to keep them on the site.
 */
export default function NotFound() {
  const cars = getFeaturedCars().slice(0, 3);

  return (
    <section className="container-page py-20 text-center">
      <p className="text-6xl font-extrabold text-primary-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">
        This page took a wrong turn
      </h1>
      <p className="mx-auto mt-3 max-w-md text-slate-500">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s
        get you back on the road.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          Back to home
        </Link>
        <Link href="/cars" className="btn-outline">
          Browse our fleet
        </Link>
        <Link href="/contact" className="btn-outline">
          Contact us
        </Link>
      </div>

      {cars.length > 0 && (
        <div className="mx-auto mt-16 max-w-5xl text-left">
          <h2 className="mb-6 text-center text-xl font-bold text-slate-900">
            Popular cars to rent
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {cars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
