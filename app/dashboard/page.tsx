import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { OnboardingChecklist } from '@/components/dashboard/OnboardingChecklist';

export const dynamic = 'force-dynamic';

/** Small stat card used across the dashboard. */
function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone: 'default' | 'green' | 'red' | 'amber';
}) {
  const tones: Record<string, string> = {
    default: 'border-slate-200 text-slate-900',
    green: 'border-emerald-200 text-emerald-700',
    red: 'border-red-200 text-red-700',
    amber: 'border-amber-200 text-amber-700',
  };
  return (
    <div className={`rounded-2xl border bg-white p-5 shadow-sm ${tones[tone]}`}>
      <p className="text-3xl font-extrabold">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

/** Main admin dashboard: fleet status at a glance. */
export default async function DashboardPage() {
  const { agencyId, role } = await requireUser();
  const [agency, cars, totalBookings, pendingBookings, pendingAiBookings, totalLeads] =
    await Promise.all([
      prisma.agency.findUnique({
        where: { id: agencyId },
        select: { name: true, whatsappEnabled: true, plan: true, subscriptionStatus: true },
      }),
      prisma.car.findMany({
        where: { agencyId },
        orderBy: { createdAt: 'asc' },
        select: {
          id: true,
          name: true,
          slug: true,
          category: true,
          pricePerDay: true,
          available: true,
          featured: true,
        },
      }),
      prisma.booking.count({ where: { agencyId } }),
      prisma.booking.count({ where: { agencyId, status: 'pending' } }),
      prisma.booking.count({
        where: { agencyId, status: 'pending', source: 'whatsapp_ai' },
      }),
      prisma.lead.count({ where: { agencyId } }),
    ]);

  // A "paid plan" for onboarding = subscribed beyond the free trial.
  const hasPaidPlan =
    agency?.plan !== 'trial' &&
    ['active', 'past_due', 'trialing'].includes(agency?.subscriptionStatus ?? '');

  const available = cars.filter((c) => c.available);
  const unavailable = cars.filter((c) => !c.available);
  const featured = cars.filter((c) => c.featured);

  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Fleet overview for {agency?.name ?? siteConfig.brand}
          </p>
        </div>
        <Link href="/dashboard/cars/new" className="btn-primary">
          + Add car
        </Link>
      </header>

      <OnboardingChecklist
        hasCar={cars.length > 0}
        whatsappConnected={Boolean(agency?.whatsappEnabled)}
        hasPaidPlan={hasPaidPlan}
        isOwner={role === 'OWNER'}
      />

      {/* Status cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Total cars" value={cars.length} tone="default" />
        <StatCard label="Available" value={available.length} tone="green" />
        <StatCard label="Unavailable" value={unavailable.length} tone="red" />
        <StatCard label="Featured" value={featured.length} tone="amber" />
      </div>

      {/* Secondary stats */}
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Bookings (all time)" value={totalBookings} tone="default" />
        <StatCard label="Pending bookings" value={pendingBookings} tone="amber" />
        {/* New AI bookings awaiting confirmation — links straight to the list. */}
        <Link
          href="/dashboard/bookings"
          className={`rounded-2xl border bg-white p-5 shadow-sm transition-colors hover:bg-slate-50 ${
            pendingAiBookings > 0 ? 'border-violet-300' : 'border-slate-200'
          }`}
        >
          <p className={`text-3xl font-extrabold ${pendingAiBookings > 0 ? 'text-violet-700' : 'text-slate-900'}`}>
            {pendingAiBookings}
          </p>
          <p className="mt-1 text-sm text-slate-500">🤖 Pending WhatsApp bookings</p>
        </Link>
        <StatCard label="WhatsApp leads" value={totalLeads} tone="default" />
      </div>

      {/* Fleet status list */}
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Fleet status</h2>
          <Link href="/dashboard/cars" className="text-sm font-semibold text-primary-600 hover:underline">
            Manage cars →
          </Link>
        </div>
        <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {cars.map((car) => (
            <li key={car.id} className="flex items-center gap-3 px-4 py-3">
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 flex-shrink-0 rounded-full ${
                  car.available ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-800">
                  {car.name}
                  {car.featured && (
                    <span className="ms-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                      Featured
                    </span>
                  )}
                </p>
                <p className="text-xs capitalize text-slate-400">{car.category}</p>
              </div>
              <span className="text-sm font-semibold text-slate-700">
                {formatPrice(car.pricePerDay, siteConfig.currency)}/day
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  car.available
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {car.available ? 'Available' : 'Unavailable'}
              </span>
            </li>
          ))}
          {cars.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-slate-500">
              No cars yet — <Link href="/dashboard/cars/new" className="text-primary-600 hover:underline">add your first car</Link>.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
