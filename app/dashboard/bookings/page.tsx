import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { siteConfig } from '@/data/config';
import { formatPrice } from '@/lib/pricing';
import { BookingForm, type CarOption } from '@/components/dashboard/BookingForm';
import { BookingRowActions } from '@/components/dashboard/BookingRowActions';

export const metadata = { title: 'Bookings' };
export const dynamic = 'force-dynamic';

function fmtDate(d: Date): string {
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function fmtDateTime(d: Date): string {
  return d.toLocaleString('en-GB', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

/**
 * Bookings tracking. Bookings are agreed on WhatsApp, so the admin logs them
 * here manually; WhatsApp click LEADS are captured automatically by
 * /api/leads so you can compare interest vs. confirmed rentals.
 */
export default async function DashboardBookingsPage() {
  const { agencyId } = await requireUser();
  const [bookings, carRows, leads, leadCount] = await Promise.all([
    prisma.booking.findMany({
      where: { agencyId },
      include: { car: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.car.findMany({
      where: { agencyId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true, name: true,
        priceDays1to3: true, priceDays4to7: true, priceDays8plus: true,
      },
    }),
    prisma.lead.findMany({ where: { agencyId }, orderBy: { createdAt: 'desc' }, take: 12 }),
    prisma.lead.count({ where: { agencyId } }),
  ]);

  const carOptions: CarOption[] = carRows.map((c) => ({
    id: c.id,
    name: c.name,
    days1to3: c.priceDays1to3,
    days4to7: c.priceDays4to7,
    days8plus: c.priceDays8plus,
  }));

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Bookings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Log bookings confirmed on WhatsApp; click leads are captured automatically.
        </p>
      </header>

      {/* Log a booking */}
      <details className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm" open={bookings.length === 0}>
        <summary className="cursor-pointer select-none px-5 py-4 text-base font-bold text-slate-900 hover:bg-slate-50">
          + Log a booking
        </summary>
        <div className="border-t border-slate-100 p-5">
          <BookingForm cars={carOptions} />
        </div>
      </details>

      {/* Bookings table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Car</th>
              <th className="px-4 py-3 font-semibold">Dates</th>
              <th className="px-4 py-3 font-semibold">Total</th>
              <th className="px-4 py-3 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50/50">
                <td className="px-4 py-3">
                  <p className="flex items-center gap-2 font-semibold text-slate-800">
                    {b.customerName}
                    {b.source === 'whatsapp_ai' && (
                      <span
                        className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-700"
                        title="Created by the AI receptionist on WhatsApp"
                      >
                        🤖 AI
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400" dir="ltr">{b.phone}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{b.car.name}</td>
                <td className="px-4 py-3 text-slate-600">
                  {fmtDate(b.startDate)} → {fmtDate(b.endDate)}
                </td>
                <td className="px-4 py-3 font-semibold text-slate-800">
                  {formatPrice(b.totalPrice, siteConfig.currency)}
                </td>
                <td className="px-4 py-3">
                  <BookingRowActions bookingId={b.id} status={b.status} />
                </td>
              </tr>
            ))}
            {bookings.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                  No bookings logged yet — use “Log a booking” above after
                  confirming a rental on WhatsApp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* WhatsApp click leads */}
      <section className="mt-10">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-bold text-slate-900">WhatsApp click leads</h2>
          <p className="text-sm text-slate-500">{leadCount} total</p>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Every “Book on WhatsApp” click on the public site is logged here
          automatically, so you can follow up and measure conversion.
        </p>
        <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {leads.map((lead) => (
            <li key={lead.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
              <span className="text-base" aria-hidden="true">💬</span>
              <span className="flex-1 font-medium text-slate-700">{lead.carName}</span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">
                {lead.location}
              </span>
              <span className="text-xs tabular-nums text-slate-400">
                {fmtDateTime(lead.createdAt)}
              </span>
            </li>
          ))}
          {leads.length === 0 && (
            <li className="px-4 py-8 text-center text-sm text-slate-500">
              No leads yet — they appear as soon as visitors click a WhatsApp
              button on the site.
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
