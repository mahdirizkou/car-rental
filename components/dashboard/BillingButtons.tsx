'use client';

import { useFormState } from 'react-dom';
import { SubmitButton } from '@/components/auth/SubmitButton';
import {
  checkoutAction,
  portalAction,
  type BillingActionState,
} from '@/app/dashboard/billing/actions';
import type { Plan, PlanId } from '@/lib/plans';

export function BillingButtons({
  plans,
  currentPlan,
  hasSubscription,
  currency = 'USD',
}: {
  plans: Plan[];
  currentPlan: PlanId;
  hasSubscription: boolean;
  currency?: string;
}) {
  const [checkoutState, checkout] = useFormState<BillingActionState, FormData>(
    checkoutAction,
    {},
  );
  const [portalState, portal] = useFormState<BillingActionState, FormData>(
    portalAction,
    {},
  );

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {plans.map((plan) => {
          const isCurrent = plan.id === currentPlan;
          return (
            <div
              key={plan.id}
              className={`rounded-2xl border p-5 shadow-sm ${
                isCurrent ? 'border-primary-500 bg-primary-50/40' : 'border-slate-200 bg-white'
              }`}
            >
              <h3 className="text-lg font-bold text-slate-900">{plan.name}</h3>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                ${plan.priceMonthly}
                <span className="text-sm font-medium text-slate-400">/mo</span>
              </p>
              <ul className="mt-3 space-y-1 text-sm text-slate-600">
                <li>{plan.limits.maxCars === null ? 'Unlimited cars' : `${plan.limits.maxCars} cars`}</li>
                <li>{plan.limits.staffSeats} seat{plan.limits.staffSeats > 1 ? 's' : ''}</li>
                <li>{plan.limits.receptionist ? '✅ AI receptionist' : '— No AI receptionist'}</li>
                {plan.limits.receptionist && (
                  <li>{plan.limits.aiMessagesPerMonth.toLocaleString()} AI msgs/mo</li>
                )}
              </ul>
              <form action={checkout} className="mt-4">
                <input type="hidden" name="planId" value={plan.id} />
                {isCurrent ? (
                  <button
                    type="button"
                    disabled
                    className="w-full cursor-default rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-500"
                  >
                    Current plan
                  </button>
                ) : (
                  <SubmitButton label="Choose plan" pendingLabel="Redirecting…" />
                )}
              </form>
            </div>
          );
        })}
      </div>

      {checkoutState.error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {checkoutState.error}
        </p>
      )}

      {hasSubscription && (
        <form action={portal} className="mt-6">
          <button
            type="submit"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage billing / cancel →
          </button>
        </form>
      )}
      {portalState.error && (
        <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {portalState.error}
        </p>
      )}
    </div>
  );
}
