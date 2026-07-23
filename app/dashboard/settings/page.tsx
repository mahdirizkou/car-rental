import Link from 'next/link';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';

export const metadata = { title: 'Settings' };
export const dynamic = 'force-dynamic';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
      <dt className="text-sm font-medium text-slate-600">{label}</dt>
      <dd className="text-sm text-slate-900">{value}</dd>
    </div>
  );
}

/**
 * Agency settings overview: the agency's profile, plan/trial status, and record
 * counts — all scoped to the signed-in user's agency. Billing (Phase 4) and the
 * WhatsApp receptionist (Phase 5) get their own pages.
 */
export default async function DashboardSettingsPage() {
  const session = await requireUser();
  const [agency, user, carCount, bookingCount, leadCount] = await Promise.all([
    prisma.agency.findUnique({ where: { id: session.agencyId } }),
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { email: true, name: true },
    }),
    prisma.car.count({ where: { agencyId: session.agencyId } }),
    prisma.booking.count({ where: { agencyId: session.agencyId } }),
    prisma.lead.count({ where: { agencyId: session.agencyId } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your agency profile and account. Billing and the WhatsApp receptionist
          have their own pages.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">Agency</h2>
        <dl className="divide-y divide-slate-100">
          <Row label="Name" value={agency?.name ?? '—'} />
          <Row
            label="Public URL slug"
            value={<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">/{agency?.slug}</code>}
          />
          <Row label="City" value={agency?.city ? `${agency.city}, ${agency.country ?? ''}` : '—'} />
          <Row label="Currency" value={agency?.defaultCurrency ?? '—'} />
          <Row label="Contact email" value={agency?.email ?? '—'} />
        </dl>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">Plan</h2>
        <dl className="divide-y divide-slate-100">
          <Row label="Plan" value={<span className="capitalize">{agency?.plan ?? '—'}</span>} />
          <Row label="Status" value={<span className="capitalize">{agency?.subscriptionStatus ?? '—'}</span>} />
          {agency?.trialEndsAt && (
            <Row label="Trial ends" value={agency.trialEndsAt.toLocaleDateString('en-GB')} />
          )}
        </dl>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">Account</h2>
        <dl className="divide-y divide-slate-100">
          <Row label="Signed in as" value={user?.email ?? '—'} />
          <Row label="Role" value={<span className="capitalize">{session.role.toLowerCase()}</span>} />
          <Row
            label="Records"
            value={`${carCount} cars · ${bookingCount} bookings · ${leadCount} leads`}
          />
        </dl>
      </section>

      <p className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
        To change your password, sign out and use{' '}
        <Link href="/forgot-password" className="font-semibold text-primary-600 hover:underline">
          Forgot password
        </Link>
        . Sessions stay valid for 7 days.
      </p>
    </div>
  );
}
