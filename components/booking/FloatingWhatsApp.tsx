'use client';

import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { buildWhatsAppLink, genericInquiryMessage } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * Floating WhatsApp button, fixed to the bottom corner on every page. It stays
 * a quiet circle until you approach it, then expands to reveal the label —
 * present without shouting. A single slow pulse ring signals "live chat"; it
 * respects prefers-reduced-motion (see globals.css).
 *
 * On car detail pages the sticky booking bar owns the bottom edge, so
 * globals.css lifts this button above it (`body:has(#sticky-book-bar)`).
 */
export function FloatingWhatsApp({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const href = buildWhatsAppLink(genericInquiryMessage(dict.wa));

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={dict.common.bookOnWhatsApp}
      onClick={() => trackWhatsAppClick('floating-button', 'floating')}
      className="floating-wa group fixed bottom-5 end-5 z-40 flex h-14 items-center gap-3 rounded-full bg-whatsapp-light px-4 text-white shadow-[0_12px_32px_-12px_rgba(37,211,102,0.9)] transition-all duration-500 ease-cinematic hover:bg-[#1eb85a] focus-visible:ring-2 focus-visible:ring-whatsapp-light focus-visible:ring-offset-2"
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 animate-pulse-ring rounded-full bg-whatsapp-light opacity-60"
      />
      <WhatsAppIcon className="relative h-7 w-7 flex-shrink-0" />
      {/* Label expands on hover/focus (desktop) — never on touch, where space is precious. */}
      <span className="relative hidden max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold opacity-0 transition-all duration-500 ease-cinematic group-hover:max-w-[14rem] group-hover:opacity-100 group-focus-visible:max-w-[14rem] group-focus-visible:opacity-100 lg:inline-block">
        {dict.common.bookOnWhatsApp}
      </span>
    </a>
  );
}
