import { requireOwner } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getEntitlements } from '@/lib/entitlements';
import { PURCHASABLE_PLANS, type PlanId } from '@/lib/plans';
import { isStripeConfigured } from '@/lib/stripe';
import { BillingButtons } from '@/components/dashboard/BillingButtons';

export const metadata = { title: 'Billing' };
export const dynamic = 'force-dynamic';

function UsageRow({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number | null;
}) {
  const over = limit !== null && used >= limit;
  return (
    <div className="flex items-center justify-between px-5 py-3">
      <dt className="text-sm font-medium text-slate-600">{label}</dt>
      <dd className={`text-sm font-semibold ${over ? 'text-red-600' : 'text-slate-900'}`}>
        {used}
        {limit === null ? ' / ∞' : ` / ${limit}`}
      </dd>
    </div>
  );
}

export default async function BillingPage({
  searchParams,
}: {
  searchParams: { success?: string; canceled?: string };
}) {
  const { agencyId } = await requireOwner();
  const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
  if (!agency) return null;

  const ent = getEntitlements(agency);
  const [carCount, userCount, inviteCount] = await Promise.all([
    prisma.car.count({ where: { agencyId } }),
    prisma.user.count({ where: { agencyId } }),
    prisma.invite.count({ where: { agencyId, acceptedAt: null } }),
  ]);
  const seatsUsed = userCount + inviteCount;
  const stripeReady = isStripeConfigured();

  return (
    <div className="mx-auto max-w-4xl">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
        <p className="mt-1 text-sm text-slate-500">
          Your plan, usage, and subscription. Payments are handled securely by
          Stripe.
        </p>
      </header>

      {searchParams.success && (
        <p className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          🎉 Subscription updated — it may take a few seconds to reflect below.
        </p>
      )}
      {searchParams.canceled && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Checkout canceled — no changes were made.
        </p>
      )}
      {!ent.canWrite && (
        <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          Your subscription is inactive, so adding cars, bookings, and teammates
          is paused. Choose a plan below to reactivate.
        </p>
      )}

      {/* Current plan + usage */}
      <section className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">
            Current plan
          </h2>
          <dl className="divide-y divide-slate-100">
            <div className="flex items-center justify-between px-5 py-3">
              <dt className="text-sm font-medium text-slate-600">Plan</dt>
              <dd className="text-sm font-semibold text-slate-900">{ent.plan.name}</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3">
              <dt className="text-sm font-medium text-slate-600">Status</dt>
              <dd className="text-sm font-semibold capitalize text-slate-900">
                {ent.status.replace('_', ' ')}
              </dd>
            </div>
            {ent.isTrialing && ent.trialEndsAt && (
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-sm font-medium text-slate-600">Trial ends</dt>
                <dd className="text-sm text-slate-900">
                  {ent.trialEndsAt.toLocaleDateString('en-GB')}
                </dd>
              </div>
            )}
            {!ent.isTrialing && ent.currentPeriodEnd && (
              <div className="flex items-center justify-between px-5 py-3">
                <dt className="text-sm font-medium text-slate-600">Renews / ends</dt>
                <dd className="text-sm text-slate-900">
                  {ent.currentPeriodEnd.toLocaleDateString('en-GB')}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="border-b border-slate-100 px-5 py-3 text-sm font-bold text-slate-900">
            Usage
          </h2>
          <dl className="divide-y divide-slate-100">
            <UsageRow label="Cars" used={carCount} limit={ent.limits.maxCars} />
            <UsageRow label="Seats (users + invites)" used={seatsUsed} limit={ent.limits.staffSeats} />
            <div className="flex items-center justify-between px-5 py-3">
              <dt className="text-sm font-medium text-slate-600">AI receptionist</dt>
              <dd className="text-sm font-semibold text-slate-900">
                {ent.limits.receptionist ? 'Included' : 'Not included'}
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* Plans + actions */}
      <section>
        <h2 className="mb-3 text-lg font-bold text-slate-900">Change plan</h2>
        {!stripeReady && (
          <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Billing isn&apos;t configured on this environment yet (missing Stripe
            keys). The plans below are shown for reference.
          </p>
        )}
        <BillingButtons
          plans={PURCHASABLE_PLANS}
          currentPlan={ent.plan.id as PlanId}
          hasSubscription={Boolean(agency.stripeSubscriptionId)}
          currency={agency.defaultCurrency}
        />
      </section>
    </div>
  );
}
