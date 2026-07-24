import Link from 'next/link';
import Image from 'next/image';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { CarRowActions } from '@/components/dashboard/CarRowActions';

export const dynamic = 'force-dynamic';

/** Cars management: table of the whole fleet with quick actions. */
export default async function DashboardCarsPage() {
  const { agencyId } = await requireUser();
  const cars = await prisma.car.findMany({
    where: { agencyId },
    include: { images: { orderBy: { order: 'asc' }, take: 1 } },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cars</h1>
          <p className="mt-1 text-sm text-slate-500">
            {cars.length} cars in the fleet — changes go live on the public site immediately.
          </p>
        </div>
        <Link href="/dashboard/cars/new" className="btn-primary">
          + Add car
        </Link>
      </header>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-semibold">Car</th>
              <th className="px-4 py-3 font-semibold">Category</th>
              <th className="px-4 py-3 font-semibold">Price/day</th>
              <th className="px-4 py-3 text-right font-semibold">Status & actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {cars.map((car) => (
              <tr key={car.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-12 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100">
                      {car.images[0] && (
                        <Image
                          src={car.images[0].src}
                          alt=""
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-800">{car.name}</p>
                      <p className="truncate font-mono text-xs text-slate-400">/{car.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">{car.category}</td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {formatPrice(car.pricePerDay, siteConfig.currency)}
                </td>
                <td className="px-4 py-3">
                  <CarRowActions
                    carId={car.id}
                    carName={car.name}
                    available={car.available}
                    featured={car.featured}
                  />
                </td>
              </tr>
            ))}
            {cars.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-slate-500">
                  No cars yet.{' '}
                  <Link href="/dashboard/cars/new" className="text-primary-600 hover:underline">
                    Add your first car
                  </Link>
                  .
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
