'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/data/config';
import { buildWhatsAppLink, buildQuickBookMessage } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon, MapPinIcon, CalendarIcon } from '@/components/ui/icons';

const categories = [
  { value: '', label: 'Any category' },
  { value: 'Economy', label: 'Economy' },
  { value: 'SUV', label: 'SUV' },
  { value: 'Luxury', label: 'Luxury' },
  { value: 'Van', label: 'Van' },
];

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Hero quick-book widget: pickup location, pickup date, return date, category.
 * Submitting opens a pre-filled WhatsApp enquiry (fastest path to a booking).
 * A secondary link browses the matching category in the fleet.
 */
export function QuickBook() {
  const router = useRouter();
  const [pickupLocation, setPickupLocation] = useState<string>(siteConfig.locations[0]);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [category, setCategory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = buildQuickBookMessage({
      pickupLocation,
      pickupDate,
      returnDate,
      category,
    });
    trackWhatsAppClick(category || 'quick-book', 'hero-quickbook');
    window.open(buildWhatsAppLink(message), '_blank', 'noopener,noreferrer');
  };

  const browseFleet = () => {
    const query = category ? `?category=${category.toLowerCase()}` : '';
    router.push(`/cars${query}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-5 shadow-xl sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      aria-label="Quick booking search"
    >
      {/* Pickup location */}
      <div>
        <label htmlFor="qb-location" className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
          <MapPinIcon className="h-3.5 w-3.5" /> Pickup location
        </label>
        <select
          id="qb-location"
          value={pickupLocation}
          onChange={(e) => setPickupLocation(e.target.value)}
          className="input"
        >
          {siteConfig.locations.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      {/* Pickup date */}
      <div>
        <label htmlFor="qb-pickup" className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
          <CalendarIcon className="h-3.5 w-3.5" /> Pickup date
        </label>
        <input
          id="qb-pickup"
          type="date"
          min={todayISO()}
          value={pickupDate}
          onChange={(e) => setPickupDate(e.target.value)}
          className="input"
        />
      </div>

      {/* Return date */}
      <div>
        <label htmlFor="qb-return" className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
          <CalendarIcon className="h-3.5 w-3.5" /> Return date
        </label>
        <input
          id="qb-return"
          type="date"
          min={pickupDate || todayISO()}
          value={returnDate}
          onChange={(e) => setReturnDate(e.target.value)}
          className="input"
        />
      </div>

      {/* Category */}
      <div>
        <label htmlFor="qb-category" className="mb-1 block text-xs font-semibold text-slate-600">
          Car category
        </label>
        <select
          id="qb-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="input"
        >
          {categories.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2">
        <button type="submit" className="btn-whatsapp w-full !py-2.5">
          <WhatsAppIcon className="h-5 w-5" />
          Check on WhatsApp
        </button>
        <button
          type="button"
          onClick={browseFleet}
          className="text-xs font-medium text-primary-600 hover:underline"
        >
          or browse the fleet →
        </button>
      </div>
    </form>
  );
}
