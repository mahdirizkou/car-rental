'use client';

import { useState } from 'react';
import type { Car } from '@/types';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { BookingModal } from '@/components/booking/BookingModal';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * A "Book on WhatsApp" button that opens the booking modal for a given car.
 * Reused on car cards, the detail page, and the sticky mobile bar.
 */
interface BookCarButtonProps {
  car: Car;
  locale: Locale;
  label?: string;
  className?: string;
  trackingLocation: string;
}

export function BookCarButton({
  car,
  locale,
  label,
  className = 'btn-whatsapp',
  trackingLocation,
}: BookCarButtonProps) {
  const dict = getDictionary(locale);
  const [open, setOpen] = useState(false);
  const text = label ?? dict.common.bookOnWhatsApp;

  if (!car.available) {
    return (
      <button type="button" disabled className="btn-outline cursor-not-allowed">
        {dict.common.currentlyUnavailable}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${text} — ${car.name}`}
      >
        <WhatsAppIcon className="h-5 w-5" />
        {text}
      </button>
      <BookingModal
        car={car}
        open={open}
        onClose={() => setOpen(false)}
        locale={locale}
        trackingLocation={trackingLocation}
      />
    </>
  );
}
