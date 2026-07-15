'use client';

import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { buildWhatsAppLink, genericInquiryMessage } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * Floating WhatsApp button, fixed to the bottom corner on every page, with a
 * subtle pulse animation. Opens a generic pre-filled chat in the current
 * language. The pulse ring respects prefers-reduced-motion (see globals.css).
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
      className="group fixed bottom-5 end-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp-light text-white shadow-lg transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-whatsapp-light focus-visible:ring-offset-2"
    >
      <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-whatsapp-light opacity-70" />
      <WhatsAppIcon className="relative h-7 w-7" />
      <span className="sr-only">{dict.common.bookOnWhatsApp}</span>
    </a>
  );
}
