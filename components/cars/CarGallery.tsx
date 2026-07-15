'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { CarImage } from '@/types';
import type { Locale } from '@/i18n/config';
import { pick } from '@/i18n';

/**
 * Image gallery for the car detail page: a large main image plus clickable
 * thumbnails. Keyboard accessible (thumbnails are real buttons).
 */
export function CarGallery({
  images,
  carName,
  locale,
}: {
  images: CarImage[];
  carName: string;
  locale: Locale;
}) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];

  return (
    <div>
      {/* Main image — priority so it's the LCP element (good Core Web Vitals). */}
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-slate-100">
        <Image
          src={main.src}
          alt={pick(main.alt, locale)}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1" role="group" aria-label={carName}>
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={pick(img.alt, locale)}
              aria-current={i === active}
              className={`relative aspect-[16/10] h-20 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                i === active ? 'border-primary-600' : 'border-transparent hover:border-slate-300'
              }`}
            >
              <Image
                src={img.src}
                alt={pick(img.alt, locale)}
                fill
                sizes="120px"
                className="object-cover"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
