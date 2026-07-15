import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import { estimatePrice, formatPrice } from '@/lib/pricing';

/**
 * -----------------------------------------------------------------------------
 * WHATSAPP CLICK-TO-CHAT HELPERS
 * -----------------------------------------------------------------------------
 * Builds `https://wa.me/<number>?text=<message>` deep links. These open the
 * WhatsApp app on mobile and WhatsApp Web on desktop — no API or payment
 * gateway needed. The business number comes from data/config.ts (which reads
 * NEXT_PUBLIC_WHATSAPP_NUMBER).
 * -----------------------------------------------------------------------------
 */

/** Build a wa.me link for an already-composed message. */
export function buildWhatsAppLink(message: string): string {
  const number = siteConfig.whatsappNumber;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/** Format an ISO date (yyyy-mm-dd) as dd/mm/yyyy for the message. */
function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

export interface BookingDetails {
  fullName: string;
  pickupDate: string; // ISO
  returnDate: string; // ISO
  pickupLocation: string;
  dropoffLocation: string;
  notes?: string;
}

/**
 * Build the pre-filled booking message for a specific car, including the live
 * price estimate from the tiered pricing.
 */
export function buildBookingMessage(car: Car, booking: BookingDetails): string {
  const { days, dailyRate, total } = estimatePrice(
    car,
    booking.pickupDate,
    booking.returnDate,
  );
  const currency = siteConfig.currency;

  const lines = [
    "Hello! I'd like to book a car:",
    `🚗 Car: ${car.name}`,
    `📅 Pickup: ${formatDate(booking.pickupDate)} at ${booking.pickupLocation}`,
    `📅 Return: ${formatDate(booking.returnDate)}`,
    `📍 Drop-off: ${booking.dropoffLocation}`,
    `👤 Name: ${booking.fullName}`,
  ];

  if (booking.notes && booking.notes.trim()) {
    lines.push(`💬 Notes: ${booking.notes.trim()}`);
  }

  lines.push(
    `Total days: ${days} — Estimated price: ${days} × ${formatPrice(
      dailyRate,
      currency,
    )} = ${formatPrice(total, currency)}`,
  );

  return lines.join('\n');
}

/** A generic message used by the floating button and header/footer links. */
export function genericInquiryMessage(): string {
  return `Hello ${siteConfig.brand}! I'd like to ask about renting a car.`;
}

/** A message pre-filled with the quick-book widget selections from the hero. */
export function buildQuickBookMessage(params: {
  pickupLocation?: string;
  pickupDate?: string;
  returnDate?: string;
  category?: string;
}): string {
  const lines = ["Hello! I'd like to book a car:"];
  if (params.category) lines.push(`🚗 Category: ${params.category}`);
  if (params.pickupLocation)
    lines.push(`📍 Pickup location: ${params.pickupLocation}`);
  if (params.pickupDate) lines.push(`📅 Pickup: ${formatDate(params.pickupDate)}`);
  if (params.returnDate) lines.push(`📅 Return: ${formatDate(params.returnDate)}`);
  lines.push('Please let me know what is available. Thank you!');
  return lines.join('\n');
}
