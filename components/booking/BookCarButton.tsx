'use client';

import { useState } from 'react';
import type { Car } from '@/types';
import { BookingModal } from '@/components/booking/BookingModal';
import { WhatsAppIcon } from '@/components/ui/icons';

/**
 * A "Book on WhatsApp" button that opens the booking modal for a given car.
 * Reused on car cards, the detail page, and the sticky mobile bar.
 */
interface BookCarButtonProps {
  car: Car;
  label?: string;
  className?: string;
  trackingLocation: string;
}

export function BookCarButton({
  car,
  label = 'Book on WhatsApp',
  className = 'btn-whatsapp',
  trackingLocation,
}: BookCarButtonProps) {
  const [open, setOpen] = useState(false);

  if (!car.available) {
    return (
      <button type="button" disabled className="btn-outline cursor-not-allowed">
        Currently unavailable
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
        aria-label={`Book ${car.name} on WhatsApp`}
      >
        <WhatsAppIcon className="h-5 w-5" />
        {label}
      </button>
      <BookingModal
        car={car}
        open={open}
        onClose={() => setOpen(false)}
        trackingLocation={trackingLocation}
      />
    </>
  );
}
