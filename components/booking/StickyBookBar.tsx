'use client';

import type { Car } from '@/types';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { formatPrice } from '@/lib/pricing';
import { BookCarButton } from '@/components/booking/BookCarButton';

/**
 * Sticky bottom bar (mobile) with the car price and a "Book on WhatsApp"
 * button, so the primary CTA is always within reach as the user scrolls the
 * detail page. Hidden on large screens, where a sticky sidebar is used instead.
 */
export function StickyBookBar({ car, locale }: { car: Car; locale: Locale }) {
  const dict = getDictionary(locale);
  return (
    <div
      id="sticky-book-bar"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-8px_24px_-12px_rgba(8,12,20,0.25)] backdrop-blur-xl lg:hidden"
    >
      <div className="container-page flex items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg font-bold leading-none text-slate-900">
            {formatPrice(car.pricePerDay, siteConfig.currency)}
          </p>
          <p className="mt-1 text-[0.65rem] uppercase tracking-[0.14em] text-slate-400">
            {dict.common.perDay}
          </p>
        </div>
        <BookCarButton
          car={car}
          locale={locale}
          label={dict.common.bookOnWhatsApp}
          className="btn-whatsapp flex-1 justify-center"
          trackingLocation="detail-sticky-bar"
        />
      </div>
    </div>
  );
}
