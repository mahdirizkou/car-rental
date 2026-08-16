/**
 * =============================================================================
 * SAAS PRODUCT CONFIGURATION (FleetChat)
 * =============================================================================
 * Identity of the PRODUCT we sell to car-rental agencies. Deliberately separate
 * from data/config.ts, which is the *demo agency* ("Atlas Car Rental") shown at
 * /{locale}/demo. Never mix the two: the SaaS landing/pricing pages read from
 * here, the demo site reads from data/config.ts, and a real tenant's storefront
 * reads its own row from the database.
 * =============================================================================
 */

export const productConfig = {
  /** Product name shown in the SaaS header, footer, titles and JSON-LD. */
  name: 'FleetChat',

  /** Public marketing domain (no protocol) — used for canonical URLs in prod. */
  domain: 'fleetchat.app',

  /** Support / sales contact shown in the SaaS footer. */
  email: 'hello@fleetchat.app',

  /** Trial length in days — must match TRIAL_DAYS in app/(auth)/actions.ts. */
  trialDays: 14,
} as const;

export type ProductConfig = typeof productConfig;
