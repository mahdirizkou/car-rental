import Link from 'next/link';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import {
  BookingsChart,
  RevenueChart,
  LeadsChart,
  TopCarsChart,
  CategoryChart,
  type TimePoint,
  type NamedValue,
} from '@/components/dashboard/StatsCharts';

export const metadata = { title: 'Statistics' };
export const dynamic = 'force-dynamic';

/* ----------------------------- date-range utils ---------------------------- */

type Range = '7d' | '30d' | '12m';

const RANGES: { value: Range; label: string }[] = [
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: '12m', label: 'Last 12 months' },
];

interface Bucket {
  key: string;
  label: string;
  start: Date;
  end: Date;
}

/** Build daily (7d/30d) or monthly (12m) buckets covering the range. */
function buildBuckets(range: Range): Bucket[] {
  const buckets: Bucket[] = [];
  const now = new Date();

  if (range === '12m') {
    for (let i = 11; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      buckets.push({
        key: `${start.getFullYear()}-${start.getMonth()}`,
        label: start.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' }),
        start,
        end,
      });
    }
  } else {
    const days = range === '7d' ? 7 : 30;
    for (let i = days - 1; i >= 0; i--) {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i + 1);
      buckets.push({
        key: start.toISOString().slice(0, 10),
        label: start.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }),
        start,
        end,
      });
    }
  }
  return buckets;
}

function bucketize(dates: { date: Date; value: number }[], buckets: Bucket[]): TimePoint[] {
  return buckets.map((b) => ({
    label: b.label,
    value: dates
      .filter((d) => d.date >= b.start && d.date < b.end)
      .reduce((sum, d) => sum + d.value, 0),
  }));
}

/* ---------------------------------- page ---------------------------------- */

export default async function AdminStatsPage({
  searchParams,
}: {
  searchParams: { range?: string };
}) {
  const range: Range = (['7d', '30d', '12m'] as const).includes(
    searchParams.range as Range,
  )
    ? (searchParams.range as Range)
    : '30d';

  const { agencyId } = await requireUser();
  const buckets = buildBuckets(range);
  const rangeStart = buckets[0].start;

  const [bookings, leads] = await Promise.all([
    prisma.booking.findMany({
      where: { agencyId, createdAt: { gte: rangeStart } },
      include: { car: { select: { name: true, category: true } } },
    }),
    prisma.lead.findMany({
      where: { agencyId, createdAt: { gte: rangeStart } },
      select: { createdAt: true },
    }),
  ]);

  /* ------------------------------ aggregations ----------------------------- */

  const bookingsOverTime = bucketize(
    bookings.map((b) => ({ date: b.createdAt, value: 1 })),
    buckets,
  );

  // Revenue counts confirmed + completed bookings only.
  const revenueOverTime = bucketize(
    bookings
      .filter((b) => b.status === 'confirmed' || b.status === 'completed')
      .map((b) => ({ date: b.createdAt, value: b.totalPrice })),
    buckets,
  );

  const leadsOverTime = bucketize(
    leads.map((l) => ({ date: l.createdAt, value: 1 })),
    buckets,
  );

  const byCar = new Map<string, number>();
  const byCategory = new Map<string, number>();
  for (const b of bookings) {
    byCar.set(b.car.name, (byCar.get(b.car.name) ?? 0) + 1);
    byCategory.set(b.car.category, (byCategory.get(b.car.category) ?? 0) + 1);
  }
  const topCars: NamedValue[] = [...byCar.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
  const categories: NamedValue[] = [...byCategory.entries()].map(
    ([name, value]) => ({ name, value }),
  );

  const totalRevenue = revenueOverTime.reduce((s, p) => s + p.value, 0);
  const confirmedCount = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'completed',
  ).length;
  const conversionRate =
    leads.length > 0 ? Math.round((confirmedCount / leads.length) * 1000) / 10 : null;

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Statistics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Bookings, revenue and WhatsApp leads —{' '}
            {RANGES.find((r) => r.value === range)?.label.toLowerCase()}.
          </p>
        </div>

        {/* Date range filter */}
        <nav aria-label="Date range" className="flex gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-slate-200">
          {RANGES.map((r) => (
            <Link
              key={r.value}
              href={`/dashboard/stats?range=${r.value}`}
              aria-current={range === r.value ? 'page' : undefined}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                range === r.value
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {r.label}
            </Link>
          ))}
        </nav>
      </header>

      {/* Headline numbers */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-extrabold text-slate-900">{bookings.length}</p>
          <p className="mt-1 text-sm text-slate-500">Bookings</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-extrabold text-emerald-600">
            {formatPrice(totalRevenue, siteConfig.currency)}
          </p>
          <p className="mt-1 text-sm text-slate-500">Revenue (confirmed + completed)</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-extrabold text-slate-900">{leads.length}</p>
          <p className="mt-1 text-sm text-slate-500">WhatsApp click leads</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-3xl font-extrabold text-primary-600">
            {conversionRate === null ? '—' : `${conversionRate}%`}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Conversion (clicks → confirmed)
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <BookingsChart data={bookingsOverTime} />
        <RevenueChart data={revenueOverTime} currency={siteConfig.currency} />
        <LeadsChart data={leadsOverTime} />
        <CategoryChart data={categories} />
        <div className="lg:col-span-2">
          <TopCarsChart data={topCars} />
        </div>
      </div>

      {bookings.length === 0 && leads.length === 0 && (
        <p className="mt-6 rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          No data in this period yet. Charts fill up as visitors click WhatsApp
          buttons and you log bookings.
        </p>
      )}
    </div>
  );
}
