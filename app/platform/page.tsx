import { requireSuperadmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getPlan } from '@/lib/plans';
import { setAgencySuspendedAction } from './actions';

export const metadata = { title: 'Agencies' };
export const dynamic = 'force-dynamic';

/** Plans that are actually billed (contribute to MRR). */
const PAYING_STATUSES = new Set(['active', 'past_due']);

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-3xl font-extrabold text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{label}</p>
    </div>
  );
}

export default async function PlatformHome() {
  await requireSuperadmin();

  const agencies = await prisma.agency.findMany({
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      slug: true,
      name: true,
      plan: true,
      subscriptionStatus: true,
      suspended: true,
      createdAt: true,
      _count: { select: { users: true, cars: true, bookings: true } },
    },
  });

  // MRR-ish: sum the monthly price of every actively-billed subscription.
  let mrr = 0;
  let payingCount = 0;
  let trialingCount = 0;
  for (const a of agencies) {
    if (a.subscriptionStatus === 'trialing') trialingCount++;
    if (PAYING_STATUSES.has(a.subscriptionStatus)) {
      mrr += getPlan(a.plan).priceMonthly;
      payingCount++;
    }
  }

  return (
    <div>
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Agencies</h1>
        <p className="mt-1 text-sm text-slate-500">
          Every tenant on the platform, their plan, and status.
        </p>
      </header>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Agencies" value={agencies.length} />
        <StatCard label="Paying" value={payingCount} />
        <StatCard label="On trial" value={trialingCount} />
        <StatCard label="MRR (est.)" value={`$${mrr.toLocaleString('en-US')}`} />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-semibold">Agency</th>
              <th className="px-4 py-3 font-semibold">Plan</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Usage</th>
              <th className="px-4 py-3 font-semibold">Joined</th>
              <th className="px-4 py-3 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {agencies.map((a) => (
              <tr key={a.id} className={a.suspended ? 'bg-red-50/40' : 'hover:bg-slate-50/50'}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-800">{a.name}</p>
                  <p className="font-mono text-xs text-slate-400">/{a.slug}</p>
                </td>
                <td className="px-4 py-3 capitalize text-slate-600">{a.plan}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-slate-600">
                    {a.subscriptionStatus.replace('_', ' ')}
                  </span>
                  {a.suspended && (
                    <span className="ms-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700">
                      suspended
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {a._count.cars} cars · {a._count.users} users · {a._count.bookings} bookings
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {a.createdAt.toLocaleDateString('en-GB')}
                </td>
                <td className="px-4 py-3 text-right">
                  <form action={setAgencySuspendedAction.bind(null, a.id, !a.suspended)}>
                    <button
                      type="submit"
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        a.suspended
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'border border-red-300 text-red-600 hover:bg-red-50'
                      }`}
                    >
                      {a.suspended ? 'Un-suspend' : 'Suspend'}
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
