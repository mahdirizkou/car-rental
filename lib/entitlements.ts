import { getPlan, type Plan, type PlanLimits } from '@/lib/plans';

/**
 * =============================================================================
 * ENTITLEMENTS
 * =============================================================================
 * Derives what an agency is allowed to do from its billing fields alone (no
 * Stripe API call), so gating works the moment an agency exists — a fresh
 * signup is `trialing` and fully functional. The Billing page, dashboard
 * actions, and the WhatsApp receptionist all read `getEntitlements(agency)`.
 *
 * Write access is blocked once a subscription lapses (past its grace period);
 * the agency can still log in, read, and upgrade. See V3_PLAN.md §3.
 * =============================================================================
 */

/** Days a `past_due` subscription keeps working past its period end. */
const GRACE_DAYS = 3;
const GRACE_MS = GRACE_DAYS * 24 * 60 * 60 * 1000;

/** The Agency billing fields entitlements depend on. */
export interface BillingFields {
  plan: string;
  subscriptionStatus: string;
  trialEndsAt: Date | null;
  currentPeriodEnd: Date | null;
  suspended: boolean;
}

export interface Entitlements {
  plan: Plan;
  limits: PlanLimits;
  status: string;
  /** Subscription is in good standing (trial/active/grace) — features usable. */
  active: boolean;
  /** Whether tenant writes (add car, log booking, invite) are allowed. */
  canWrite: boolean;
  /** Whether the WhatsApp AI receptionist may run for this agency. */
  receptionistEnabled: boolean;
  isTrialing: boolean;
  trialEndsAt: Date | null;
  currentPeriodEnd: Date | null;
}

export function getEntitlements(agency: BillingFields): Entitlements {
  const plan = getPlan(agency.plan);
  const limits = plan.limits;
  const status = agency.subscriptionStatus;
  const now = Date.now();

  let active: boolean;
  if (agency.suspended) {
    active = false;
  } else if (status === 'active') {
    active = true;
  } else if (status === 'trialing') {
    active = !agency.trialEndsAt || agency.trialEndsAt.getTime() > now;
  } else if (status === 'past_due') {
    // Grace period after the period end before writes are blocked.
    active =
      !!agency.currentPeriodEnd &&
      now < agency.currentPeriodEnd.getTime() + GRACE_MS;
  } else if (status === 'canceled') {
    // Stripe keeps access until the paid period ends (cancel_at_period_end).
    active = !!agency.currentPeriodEnd && now < agency.currentPeriodEnd.getTime();
  } else {
    active = false;
  }

  return {
    plan,
    limits,
    status,
    active,
    canWrite: active,
    receptionistEnabled: active && limits.receptionist,
    isTrialing: status === 'trialing',
    trialEndsAt: agency.trialEndsAt,
    currentPeriodEnd: agency.currentPeriodEnd,
  };
}

/** True if adding one more car would exceed the plan's fleet limit. */
export function carLimitReached(limits: PlanLimits, currentCount: number): boolean {
  return limits.maxCars !== null && currentCount >= limits.maxCars;
}

/** True if adding one more seat (user or pending invite) would exceed the plan. */
export function seatLimitReached(limits: PlanLimits, currentSeats: number): boolean {
  return currentSeats >= limits.staffSeats;
}
