import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import { estimatePrice, formatPrice } from '@/lib/pricing';
import { format } from '@/i18n';
import type { Dictionary } from '@/i18n/getDictionary';

/**
 * -----------------------------------------------------------------------------
 * WHATSAPP CLICK-TO-CHAT HELPERS
 * -----------------------------------------------------------------------------
 * Builds `https://wa.me/<number>?text=<message>` deep links. These open the
 * WhatsApp app on mobile and WhatsApp Web on desktop — no API or payment
 * gateway needed. Messages are written in the visitor's current language using
 * the `wa` section of the dictionary (i18n/dictionaries/*).
 * -----------------------------------------------------------------------------
 */

type WaDict = Dictionary['wa'];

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
 * Build the pre-filled booking message for a specific car, in the given
 * language, including the live price estimate from the tiered pricing.
 */
export function buildBookingMessage(
  car: Car,
  booking: BookingDetails,
  wa: WaDict,
): string {
  const { days, dailyRate, total } = estimatePrice(
    car,
    booking.pickupDate,
    booking.returnDate,
  );
  const currency = siteConfig.currency;

  const lines = [
    wa.bookingIntro,
    `🚗 ${wa.car}: ${car.name}`,
    `📅 ${wa.pickup}: ${formatDate(booking.pickupDate)} ${wa.at} ${booking.pickupLocation}`,
    `📅 ${wa.return}: ${formatDate(booking.returnDate)}`,
    `📍 ${wa.dropoff}: ${booking.dropoffLocation}`,
    `👤 ${wa.name}: ${booking.fullName}`,
  ];

  if (booking.notes && booking.notes.trim()) {
    lines.push(`💬 ${wa.notes}: ${booking.notes.trim()}`);
  }

  lines.push(
    `${wa.totalDays}: ${days} — ${wa.estimatedPrice}: ${days} × ${formatPrice(
      dailyRate,
      currency,
    )} = ${formatPrice(total, currency)}`,
  );

  return lines.join('\n');
}

/** A generic message used by the floating button and header/footer links. */
export function genericInquiryMessage(wa: WaDict): string {
  return format(wa.generic, { brand: siteConfig.brand });
}

/** A message pre-filled with the quick-book widget selections from the hero. */
export function buildQuickBookMessage(
  params: {
    pickupLocation?: string;
    pickupDate?: string;
    returnDate?: string;
    category?: string;
  },
  wa: WaDict,
): string {
  const lines = [wa.quickIntro];
  if (params.category) lines.push(`🚗 ${wa.category}: ${params.category}`);
  if (params.pickupLocation)
    lines.push(`📍 ${wa.pickupLocation}: ${params.pickupLocation}`);
  if (params.pickupDate) lines.push(`📅 ${wa.pickup}: ${formatDate(params.pickupDate)}`);
  if (params.returnDate) lines.push(`📅 ${wa.return}: ${formatDate(params.returnDate)}`);
  lines.push(wa.quickOutro);
  return lines.join('\n');
}
