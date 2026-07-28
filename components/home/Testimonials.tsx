'use client';

import { useState } from 'react';
import { reviews, averageRating, reviewCount, hasReviews } from '@/data/reviews';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick } from '@/i18n';
import { StarIcon, ChevronRightIcon } from '@/components/ui/icons';
import { Reveal } from '@/components/motion/Reveal';

/** Row of filled/empty stars for a given rating. */
function Stars({ rating, className = '' }: { rating: number; className?: string }) {
  return (
    <div className={`flex gap-0.5 ${className}`} role="img" aria-label={`${rating}/5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          className={`h-4 w-4 ${i < rating ? 'text-amber-400' : 'text-white/15'}`}
        />
      ))}
    </div>
  );
}

/**
 * Customer testimonials, presented as an editorial pull-quote rather than a
 * card carousel. Real reviews still come from data/reviews.ts and the whole
 * section hides itself automatically when there are none — no invented
 * social proof.
 */
export function Testimonials({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).testimonials;
  const [index, setIndex] = useState(0);

  if (!hasReviews) return null;

  const prev = () => setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIndex((i) => (i + 1) % reviews.length);
  const review = reviews[index];

  return (
    <section
      className="on-dark relative overflow-hidden bg-ink-900 py-20 text-white sm:py-28"
      aria-label={t.heading}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cine-bloom" />

      <div className="container-page relative">
        <Reveal variant="up">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow-light">
                <span className="h-px w-8 bg-white/40" aria-hidden="true" />
                {t.eyebrow}
              </p>
              <h2 className="display-lg mt-5 text-white">{t.heading}</h2>
            </div>
            <div className="flex items-center gap-3">
              <Stars rating={Math.round(averageRating)} />
              <span className="font-display text-lg font-semibold">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-sm text-white/60">
                ({reviewCount} {t.reviews})
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal variant="up" delay={120} className="mt-14 block">
          <figure className="max-w-4xl">
            {/* The quote itself is the design. */}
            <blockquote
              key={review.id}
              className="animate-fade-in font-display text-2xl font-medium leading-[1.25] tracking-tight text-white sm:text-3xl lg:text-[2.6rem]"
            >
              <span aria-hidden="true" className="text-white/25">
                “
              </span>
              {pick(review.text, locale)}
              <span aria-hidden="true" className="text-white/25">
                ”
              </span>
            </blockquote>

            <figcaption className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-6">
              <span className="font-semibold text-white">{review.author}</span>
              <Stars rating={review.rating} />
              {review.car && (
                <span className="text-sm text-white/60">
                  {t.rented}: {review.car}
                </span>
              )}
            </figcaption>
          </figure>
        </Reveal>

        {/* Controls */}
        <div className="mt-10 flex items-center gap-5">
          <button
            type="button"
            onClick={prev}
            aria-label={t.prev}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/70 transition-all duration-300 ease-cinematic hover:border-white/60 hover:text-white"
          >
            <ChevronRightIcon className="h-4 w-4 rotate-180 rtl:rotate-0" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label={t.next}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white/70 transition-all duration-300 ease-cinematic hover:border-white/60 hover:text-white"
          >
            <ChevronRightIcon className="h-4 w-4 rtl:rotate-180" />
          </button>

          <div className="flex gap-2" role="tablist" aria-label={t.heading}>
            {reviews.map((r, i) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${t.review} ${i + 1}`}
                onClick={() => setIndex(i)}
                className="group flex h-11 items-center px-1"
              >
                <span
                  className={`block h-px transition-all duration-500 ease-cinematic ${
                    i === index ? 'w-12 bg-white' : 'w-6 bg-white/25 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
