'use client';

import { useState } from 'react';
import { reviews, averageRating, reviewCount, hasReviews } from '@/data/reviews';
import { StarIcon } from '@/components/ui/icons';

/** Row of filled/empty stars for a given rating. */
function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          className={`h-5 w-5 ${i < rating ? 'text-amber-400' : 'text-slate-200'}`}
        />
      ))}
    </div>
  );
}

/**
 * Customer testimonials slider. Real reviews come from data/reviews.ts. The
 * whole section hides itself automatically if there are no reviews (so the
 * matching Review/AggregateRating schema is never faked).
 */
export function Testimonials() {
  const [index, setIndex] = useState(0);

  if (!hasReviews) return null;

  const prev = () => setIndex((i) => (i - 1 + reviews.length) % reviews.length);
  const next = () => setIndex((i) => (i + 1) % reviews.length);
  const review = reviews[index];

  return (
    <section className="section" aria-label="Customer reviews">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="heading-2">What our customers say</h2>
          <div className="mt-3 flex items-center justify-center gap-2">
            <Stars rating={Math.round(averageRating)} />
            <span className="text-sm font-semibold text-slate-700">
              {averageRating.toFixed(1)}
            </span>
            <span className="text-sm text-slate-400">
              ({reviewCount} reviews)
            </span>
          </div>
        </div>

        {/* Slider */}
        <div className="mx-auto mt-8 max-w-2xl">
          <blockquote className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Stars rating={review.rating} />
            <p className="mt-4 text-lg leading-relaxed text-slate-700">
              “{review.text}”
            </p>
            <footer className="mt-5">
              <p className="font-semibold text-slate-900">{review.author}</p>
              {review.car && (
                <p className="text-sm text-slate-400">Rented: {review.car}</p>
              )}
            </footer>
          </blockquote>

          {/* Controls */}
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-slate-600 hover:bg-slate-50"
            >
              ‹
            </button>
            <div className="flex gap-1.5" role="tablist" aria-label="Choose review">
              {reviews.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Review ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === index ? 'w-6 bg-primary-600' : 'w-2 bg-slate-300'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 text-slate-600 hover:bg-slate-50"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
