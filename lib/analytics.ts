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
 * Track a WhatsApp booking click:
 *  1. GA4 conversion event `whatsapp_booking_click` (if GA is configured)
 *  2. a Lead row in the database (visible in the admin dashboard), via a
 *     fire-and-forget call to /api/leads — `keepalive` lets the request
 *     finish even though the browser is about to open WhatsApp.
 *
 * @param carName  Name of the car (or a label like "floating-button").
 * @param location Where the click happened (e.g. "car-detail", "hero").
 */
export function trackWhatsAppClick(carName: string, location: string): void {
  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', 'whatsapp_booking_click', {
      car_name: carName,
      click_location: location,
    });
  }

  // Log the lead for the admin dashboard. Errors are ignored on purpose —
  // analytics must never block or break the booking flow.
  try {
    void fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ carName, location }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* ignore */
  }
}
