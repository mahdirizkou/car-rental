import { CarForm } from '@/components/dashboard/CarForm';
import { createCarAction } from '../actions';

export const metadata = { title: 'Add car' };

export default function NewCarPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Add a new car</h1>
        <p className="mt-1 text-sm text-slate-500">
          Fill in every language field — the public site shows this car in
          English, French and Arabic.
        </p>
      </header>
      <CarForm car={null} action={createCarAction} submitLabel="Create car" />
    </div>
  );
}
