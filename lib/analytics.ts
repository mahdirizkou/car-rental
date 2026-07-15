/**
 * -----------------------------------------------------------------------------
 * GOOGLE ANALYTICS 4 EVENT TRACKING
 * -----------------------------------------------------------------------------
 * Fires conversion events for WhatsApp booking clicks. Safe to call even when
 * GA is not configured — it simply no-ops if `gtag` is unavailable.
 * -----------------------------------------------------------------------------
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

/**
 * Track a WhatsApp booking click as a GA4 conversion event.
 * @param carName  Name of the car (or a label like "floating-button").
 * @param location Where the click happened (e.g. "car-detail", "hero").
 */
export function trackWhatsAppClick(carName: string, location: string): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'whatsapp_booking_click', {
    car_name: carName,
    click_location: location,
  });
}
