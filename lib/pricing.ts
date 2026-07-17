import type { Car, TieredPricing } from '@/types';

/**
 * -----------------------------------------------------------------------------
 * PRICING LOGIC
 * -----------------------------------------------------------------------------
 * Central place for calculating rental duration and estimated totals using the
 * tiered pricing defined on each car. Used by the booking modal (live estimate)
 * and by the WhatsApp message builder.
 * -----------------------------------------------------------------------------
 */

/**
 * Number of whole rental days between two dates (inclusive of the pickup day).
 * A same-day pickup/return counts as 1 day. Returns 0 for invalid input.
 */
export function calculateDays(pickup: string, ret: string): number {
  if (!pickup || !ret) return 0;
  const start = new Date(pickup);
  const end = new Date(ret);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  const diffMs = end.getTime() - start.getTime();
  if (diffMs < 0) return 0;
  const days = Math.round(diffMs / (1000 * 60 * 60 * 24));
  // Minimum billable rental is 1 day.
  return Math.max(days, 1);
}

/** The applicable per-day rate for a rental length, given a tier table. */
export function rateForDays(tiers: TieredPricing, days: number): number {
  if (days >= 8) return tiers.days8plus;
  if (days >= 4) return tiers.days4to7;
  return tiers.days1to3;
}

/**
 * The applicable per-day rate for a given number of days, using the car's
 * tiered pricing (cheaper for longer rentals).
 */
export function getDailyRate(car: Car, days: number): number {
  return rateForDays(car.tieredPricing, days);
}

export interface PriceEstimate {
  days: number;
  dailyRate: number;
  total: number;
}

/** Full price estimate for a car over a date range. */
export function estimatePrice(car: Car, pickup: string, ret: string): PriceEstimate {
  const days = calculateDays(pickup, ret);
  const dailyRate = getDailyRate(car, days);
  return { days, dailyRate, total: days * dailyRate };
}

/** Format a number as a price string with the configured currency. */
export function formatPrice(amount: number, currency: string): string {
  return `${amount.toLocaleString('en-US')} ${currency}`;
}
