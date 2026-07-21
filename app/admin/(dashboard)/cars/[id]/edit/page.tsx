import { notFound } from 'next/navigation';
import { prisma } from '@/lib/db';
import { toCar } from '@/lib/cars';
import { CarForm } from '@/components/admin/CarForm';
import { updateCarAction } from '../../actions';

export const metadata = { title: 'Edit car' };
export const dynamic = 'force-dynamic';

export default async function EditCarPage({ params }: { params: { id: string } }) {
  const row = await prisma.car.findUnique({
    where: { id: params.id },
    include: { images: true },
  });
  if (!row) notFound();

  const car = toCar(row);
  // Bind the car id so the shared form can call the update action directly.
  const action = updateCarAction.bind(null, row.id);

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Edit {car.name}</h1>
        <p className="mt-1 text-sm text-slate-500">
          Changes are published to the live site as soon as you save.
        </p>
      </header>
      <CarForm car={car} action={action} submitLabel="Save changes" />
    </div>
  );
}
