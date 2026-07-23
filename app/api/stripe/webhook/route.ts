import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe } from '@/lib/stripe';
import { prisma } from '@/lib/db';
import { planForPriceId } from '@/lib/plans';

/**
 * Stripe webhook — keeps each Agency's subscription state in sync.
 *
 *   POST — verify the signature over the RAW body with STRIPE_WEBHOOK_SECRET,
 *          then handle subscription lifecycle events. This is a legitimate
 *          cross-tenant resolver (documented exception to tenant scoping): it
 *          resolves the agency from the subscription metadata / customer id.
 *
 * Always returns 200 quickly on handled/ignored events so Stripe doesn't retry;
 * returns 400 only when the signature can't be verified.
 */

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Map a Stripe subscription onto the owning Agency. */
async function syncSubscription(sub: Stripe.Subscription): Promise<void> {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  const priceId = sub.items.data[0]?.price?.id ?? null;
  const plan = planForPriceId(priceId);

  // Resolve the agency: prefer the metadata we set at checkout, else the customer.
  const agencyId = sub.metadata?.agencyId;
  const agency = agencyId
    ? await prisma.agency.findUnique({ where: { id: agencyId } })
    : await prisma.agency.findUnique({ where: { stripeCustomerId: customerId } });
  if (!agency) {
    console.error('[stripe webhook] no agency for subscription', sub.id);
    return;
  }

  await prisma.agency.update({
    where: { id: agency.id },
    data: {
      stripeCustomerId: customerId,
      stripeSubscriptionId: sub.id,
      subscriptionStatus: sub.status,
      // Keep the plan mapped from the active price; leave unchanged if unknown.
      ...(plan ? { plan: plan.id } : {}),
      currentPeriodEnd: sub.current_period_end
        ? new Date(sub.current_period_end * 1000)
        : null,
    },
  });
}

export async function POST(request: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get('stripe-signature');
  const rawBody = await request.text();

  if (!secret || !signature) {
    return new NextResponse('Webhook not configured', { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret);
  } catch (e) {
    console.error('[stripe webhook] signature verification failed', e);
    return new NextResponse('Invalid signature', { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.subscription) {
          const subId =
            typeof session.subscription === 'string'
              ? session.subscription
              : session.subscription.id;
          const sub = await getStripe().subscriptions.retrieve(subId);
          await syncSubscription(sub);
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      }
      default:
        // Ignore other event types.
        break;
    }
  } catch (e) {
    console.error('[stripe webhook] handler error', event.type, e);
    // Swallow: returning 200 avoids infinite Stripe retries on our bugs; the
    // error is logged for investigation.
  }

  return NextResponse.json({ received: true });
}
