import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { siteConfig } from '@/data/config';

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
 * Settings overview. Business info (name, phone, address, hours) lives in
 * data/config.ts and env vars — this page shows what's currently active and
 * where to change it.
 */
export default async function AdminSettingsPage() {
  const email = await getSession();
  const [carCount, bookingCount, leadCount] = await Promise.all([
    prisma.car.count(),
    prisma.booking.count(),
    prisma.lead.count(),
  ]);

  const dbUrl = process.env.DATABASE_URL ?? '(not set)';
  const dbKind = dbUrl.startsWith('file:') ? 'SQLite (local file)' : 'External database';

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Current configuration — values are edited in <code className="rounded bg-slate-100 px-1">data/config.ts</code> and{' '}
          <code className="rounded bg-slate-100 px-1">.env</code>, then redeploy.
        </p>
      </header>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">Business (data/config.ts)</h2>
        <dl className="divide-y divide-slate-100">
          <Row label="Brand" value={siteConfig.brand} />
          <Row label="City" value={`${siteConfig.city}, ${siteConfig.country}`} />
          <Row label="Phone" value={siteConfig.phone} />
          <Row label="Email" value={siteConfig.email} />
          <Row label="Currency" value={siteConfig.currency} />
          <Row
            label="WhatsApp number"
            value={<code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{siteConfig.whatsappNumber}</code>}
          />
          <Row label="Public URL" value={siteConfig.url} />
        </dl>
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">Admin & database (.env)</h2>
        <dl className="divide-y divide-slate-100">
          <Row label="Signed in as" value={email ?? '—'} />
          <Row label="Database" value={dbKind} />
          <Row
            label="Records"
            value={`${carCount} cars · ${bookingCount} bookings · ${leadCount} leads`}
          />
        </dl>
      </section>

      <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <strong>Changing the admin password:</strong> edit{' '}
        <code className="rounded bg-amber-100 px-1">ADMIN_PASSWORD</code> in your{' '}
        <code className="rounded bg-amber-100 px-1">.env</code> file (or the Vercel
        environment variables) and restart/redeploy. Sessions stay valid for 7
        days or until <code className="rounded bg-amber-100 px-1">AUTH_SECRET</code> changes.
      </p>
    </div>
  );
}
