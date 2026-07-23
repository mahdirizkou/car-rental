'use server';

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/db';
import { requireOwner } from '@/lib/auth';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { getPlan, isPlanId } from '@/lib/plans';
import { appUrl } from '@/lib/accounts';

export interface BillingActionState {
  error?: string;
}

/** Owner starts (or upgrades) a subscription via Stripe Checkout. */
export async function checkoutAction(
  _prev: BillingActionState,
  formData: FormData,
): Promise<BillingActionState> {
  const { agencyId } = await requireOwner();

  if (!isStripeConfigured()) {
    return { error: 'Billing is not configured yet (missing STRIPE_SECRET_KEY).' };
  }

  const planId = String(formData.get('planId') ?? '');
  if (!isPlanId(planId)) return { error: 'Unknown plan.' };
  const plan = getPlan(planId);
  if (!plan.purchasable || !plan.stripePriceId) {
    return { error: `The ${plan.name} plan is not available for checkout.` };
  }

  const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
  if (!agency) return { error: 'Agency not found.' };

  const stripe = getStripe();

  // Reuse the agency's Stripe customer, or create one and remember it.
  let customerId = agency.stripeCustomerId;
  if (!customerId) {
    const customer = await stripe.customers.create({
      email: agency.email ?? undefined,
      name: agency.name,
      metadata: { agencyId: agency.id },
    });
    customerId = customer.id;
    await prisma.agency.update({
      where: { id: agency.id },
      data: { stripeCustomerId: customerId },
    });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer: customerId,
    line_items: [{ price: plan.stripePriceId, quantity: 1 }],
    client_reference_id: agency.id,
    subscription_data: { metadata: { agencyId: agency.id } },
    allow_promotion_codes: true,
    success_url: `${appUrl()}/dashboard/billing?success=1`,
    cancel_url: `${appUrl()}/dashboard/billing?canceled=1`,
  });

  if (!session.url) return { error: 'Could not start checkout. Try again.' };
  redirect(session.url);
}

/** Owner opens the Stripe Customer Portal to manage/cancel their subscription. */
export async function portalAction(
  _prev: BillingActionState,
  _formData: FormData,
): Promise<BillingActionState> {
  const { agencyId } = await requireOwner();

  if (!isStripeConfigured()) {
    return { error: 'Billing is not configured yet (missing STRIPE_SECRET_KEY).' };
  }

  const agency = await prisma.agency.findUnique({ where: { id: agencyId } });
  if (!agency?.stripeCustomerId) {
    return { error: 'No billing account yet — subscribe to a plan first.' };
  }

  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: agency.stripeCustomerId,
    return_url: `${appUrl()}/dashboard/billing`,
  });

  redirect(session.url);
}
