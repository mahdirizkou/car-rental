/**
 * =============================================================================
 * PLANS & LIMITS (single source of truth)
 * =============================================================================
 * The SaaS subscription tiers and their per-plan limits. Prices are placeholders
 * (USD/month) — adjust freely. The real Stripe price IDs come from env so the
 * same code runs against any Stripe account (test or live).
 *
 * Trial: 14 days with the full Pro feature set so new agencies can try the
 * receptionist; enforced by `trialEndsAt` on the Agency.
 * =============================================================================
 */

export type PlanId = 'trial' | 'starter' | 'pro' | 'business';

export interface PlanLimits {
  /** Max cars in the fleet. null = unlimited. */
  maxCars: number | null;
  /** Whether the WhatsApp AI receptionist is included. */
  receptionist: boolean;
  /** Total user seats (owner + staff). */
  staffSeats: number;
  /** Monthly AI receptionist message cap (0 when the receptionist is excluded). */
  aiMessagesPerMonth: number;
}

export interface Plan {
  id: PlanId;
  name: string;
  /** Display price in USD per month (placeholder — change as needed). */
  priceMonthly: number;
  /** Stripe Price ID (env). null for the trial (no checkout). */
  stripePriceId: string | null;
  /** Whether this plan is selectable at checkout (trial is not). */
  purchasable: boolean;
  limits: PlanLimits;
}

export const PLANS: Record<PlanId, Plan> = {
  trial: {
    id: 'trial',
    name: 'Trial',
    priceMonthly: 0,
    stripePriceId: null,
    purchasable: false,
    limits: { maxCars: 25, receptionist: true, staffSeats: 3, aiMessagesPerMonth: 1000 },
  },
  starter: {
    id: 'starter',
    name: 'Starter',
    priceMonthly: 29,
    stripePriceId: process.env.STRIPE_PRICE_STARTER ?? null,
    purchasable: true,
    limits: { maxCars: 5, receptionist: false, staffSeats: 1, aiMessagesPerMonth: 0 },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    priceMonthly: 79,
    stripePriceId: process.env.STRIPE_PRICE_PRO ?? null,
    purchasable: true,
    limits: { maxCars: 25, receptionist: true, staffSeats: 3, aiMessagesPerMonth: 1000 },
  },
  business: {
    id: 'business',
    name: 'Business',
    priceMonthly: 199,
    stripePriceId: process.env.STRIPE_PRICE_BUSINESS ?? null,
    purchasable: true,
    limits: { maxCars: null, receptionist: true, staffSeats: 10, aiMessagesPerMonth: 5000 },
  },
};

export const PLAN_ORDER: PlanId[] = ['trial', 'starter', 'pro', 'business'];

/** Plans a user can buy/switch to, in display order. */
export const PURCHASABLE_PLANS: Plan[] = PLAN_ORDER.map((id) => PLANS[id]).filter(
  (p) => p.purchasable,
);

export function isPlanId(value: unknown): value is PlanId {
  return typeof value === 'string' && value in PLANS;
}

export function getPlan(id: string): Plan {
  return isPlanId(id) ? PLANS[id] : PLANS.trial;
}

/** Reverse-lookup a plan by its Stripe Price ID (used by the webhook). */
export function planForPriceId(priceId: string | null | undefined): Plan | null {
  if (!priceId) return null;
  return (
    PLAN_ORDER.map((id) => PLANS[id]).find((p) => p.stripePriceId === priceId) ?? null
  );
}
