import Link from 'next/link';
import { getFeaturedCars } from '@/data/cars';
import { CarCard } from '@/components/cars/CarCard';

/**
 * Homepage "Featured cars" section. Pulls cars flagged `featured: true` from
 * data/cars.ts. The first card is priority-loaded for better LCP.
 */
export function FeaturedCars() {
  const cars = getFeaturedCars();
  if (cars.length === 0) return null;

  return (
    <section className="section">
      <div className="container-page">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="heading-2">Featured cars</h2>
            <p className="mt-2 text-slate-500">
              Our most popular vehicles, ready to book on WhatsApp.
            </p>
          </div>
          <Link href="/cars" className="btn-outline">
            View all cars
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car, i) => (
            <CarCard key={car.id} car={car} priority={i === 0} />
          ))}
        </div>
      </div>
    </section>
  );
}
