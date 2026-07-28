'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, localizedPath } from '@/i18n';
import { buildWhatsAppLink, buildQuickBookMessage } from '@/lib/whatsapp';
import { trackWhatsAppClick } from '@/lib/analytics';
import { WhatsAppIcon, MapPinIcon, CalendarIcon } from '@/components/ui/icons';

function todayISO() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Hero quick-book widget: pickup location, pickup date, return date, category.
 * Submitting opens a pre-filled WhatsApp enquiry (fastest path to a booking).
 * A secondary link browses the matching category in the fleet.
 */
export function QuickBook({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.quickBook;
  const router = useRouter();

  const locationOptions = siteConfig.locations.map((loc) => pick(loc, locale));
  const categoryOptions = [
    { value: '', label: t.anyCategory },
    { value: 'economy', label: dict.categories.economy },
    { value: 'suv', label: dict.categories.suv },
    { value: 'luxury', label: dict.categories.luxury },
    { value: 'van', label: dict.categories.van },
  ];

  const [pickupLocation, setPickupLocation] = useState<string>(locationOptions[0]);
  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [category, setCategory] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const categoryLabel = categoryOptions.find((c) => c.value === category)?.label;
    const message = buildQuickBookMessage(
      {
        pickupLocation,
        pickupDate,
        returnDate,
        category: category ? categoryLabel : undefined,
      },
      dict.wa,
    );
    trackWhatsAppClick(category || 'quick-book', 'hero-quickbook');
    window.open(buildWhatsAppLink(message), '_blank', 'noopener,noreferrer');
  };

  const browseFleet = () => {
    const query = category ? `?category=${category}` : '';
    router.push(`${localizedPath(locale, '/cars')}${query}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-md sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      aria-label={t.ariaLabel}
    >
      <div>
        <label htmlFor="qb-location" className="mb-1.5 flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/65">
          <MapPinIcon className="h-3.5 w-3.5" /> {t.pickupLocation}
        </label>
        <select id="qb-location" value={pickupLocation} onChange={(e) => setPickupLocation(e.target.value)} className="input-dark">
          {locationOptions.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="qb-pickup" className="mb-1.5 flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/65">
          <CalendarIcon className="h-3.5 w-3.5" /> {t.pickupDate}
        </label>
        <input id="qb-pickup" type="date" min={todayISO()} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} className="input-dark" />
      </div>

      <div>
        <label htmlFor="qb-return" className="mb-1.5 flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/65">
          <CalendarIcon className="h-3.5 w-3.5" /> {t.returnDate}
        </label>
        <input id="qb-return" type="date" min={pickupDate || todayISO()} value={returnDate} onChange={(e) => setReturnDate(e.target.value)} className="input-dark" />
      </div>

      <div>
        <label htmlFor="qb-category" className="mb-1.5 block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-white/65">
          {t.carCategory}
        </label>
        <select id="qb-category" value={category} onChange={(e) => setCategory(e.target.value)} className="input-dark">
          {categoryOptions.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <button type="submit" className="btn-whatsapp w-full !py-3">
          <WhatsAppIcon className="h-5 w-5" />
          {t.checkOnWhatsApp}
        </button>
        <button type="button" onClick={browseFleet} className="link-underline self-center text-xs font-medium text-white/60 transition-colors hover:text-white">
          {t.browseFleet}
        </button>
      </div>
    </form>
  );
}
