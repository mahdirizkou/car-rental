import { revalidatePath } from 'next/cache';
import { locales } from '@/i18n/config';

/**
 * -----------------------------------------------------------------------------
 * CACHE REVALIDATION HELPERS
 * -----------------------------------------------------------------------------
 * A booking created or changed by EITHER the admin dashboard OR the AI agent
 * must be reflected instantly on the public site and the admin. Both code paths
 * call these helpers so the set of revalidated paths stays in one place.
 * -----------------------------------------------------------------------------
 */

/**
 * Revalidate every public page that shows a car's availability/price — its
 * detail page in all three locales, the fleet listing, and the homepage
 * (featured cars). Call after any change to a car or its bookings.
 */
export function revalidateCarPages(carSlug: string): void {
  for (const locale of locales) {
    revalidatePath(`/${locale}/cars/${carSlug}`);
    revalidatePath(`/${locale}/cars`);
    revalidatePath(`/${locale}`);
  }
}

/** Revalidate the dashboard home and bookings list. */
export function revalidateAdmin(): void {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/bookings');
}
