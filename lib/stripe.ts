import 'server-only';
import Stripe from 'stripe';

/**
 * -----------------------------------------------------------------------------
 * STRIPE CLIENT (server-only)
 * -----------------------------------------------------------------------------
 * Uses test-mode keys in development. `getStripe()` throws a clear error if the
 * secret key is missing so callers can surface "billing not configured" instead
 * of crashing. The webhook secret is read separately in the webhook route.
 * -----------------------------------------------------------------------------
 */

let cached: Stripe | null = null;

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function getStripe(): Stripe {
  if (cached) return cached;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    throw new Error(
      'STRIPE_SECRET_KEY is not set. Add your Stripe test key to enable billing.',
    );
  }
  // Pin the SDK's bundled API version (omit apiVersion to avoid literal-type drift).
  cached = new Stripe(key);
  return cached;
}
