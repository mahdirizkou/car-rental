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
      {/* Main image — priority so it's the LCP element (good Core Web Vitals).
          Switching images cross-fades instead of cutting, and hovering pushes
          slowly into the photo. */}
      <div className="group relative aspect-[16/10] overflow-hidden rounded-3xl bg-ink-800">
        <Image
          key={main.src}
          src={main.src}
          alt={pick(main.alt, locale)}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="animate-fade-in object-cover transition-transform duration-[1200ms] ease-cinematic group-hover:scale-[1.04]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950/25 to-transparent"
        />
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-1" role="group" aria-label={carName}>
          {images.map((img, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={pick(img.alt, locale)}
              aria-current={i === active}
              className={`relative aspect-[16/10] h-20 flex-shrink-0 overflow-hidden rounded-xl transition-all duration-500 ease-cinematic ${
                i === active
                  ? 'opacity-100 ring-2 ring-slate-900 ring-offset-2'
                  : 'opacity-60 hover:opacity-100'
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
