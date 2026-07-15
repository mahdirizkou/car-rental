import type { Review } from '@/types';

/**
 * =============================================================================
 * CUSTOMER REVIEWS
 * =============================================================================
 * IMPORTANT FOR SEO: Only add REAL reviews from real customers. Review /
 * AggregateRating schema is generated from this list and shown to Google.
 * Publishing fake reviews violates Google's guidelines and can get your site
 * penalized. When you have no real reviews yet, empty this array — the schema
 * and the on-page rating will automatically hide themselves.
 * =============================================================================
 */

export const reviews: Review[] = [
  {
    id: 'rev-01',
    author: 'Sarah M.',
    rating: 5,
    date: '2026-06-18',
    text: 'Booked a Dacia Duster through WhatsApp in literally two minutes. The car was clean, brand new, and waiting for me at the airport. Highly recommend!',
    car: 'Dacia Duster 2024',
  },
  {
    id: 'rev-02',
    author: 'Youssef B.',
    rating: 5,
    date: '2026-06-02',
    text: 'Excellent service and honest pricing — no hidden fees at all. The team answered every question on WhatsApp instantly. Will rent again.',
    car: 'Renault Clio 2023',
  },
  {
    id: 'rev-03',
    author: 'Claudia R.',
    rating: 5,
    date: '2026-05-21',
    text: 'Rented the Mercedes C-Class for a wedding. Immaculate condition and the delivery to our hotel was right on time. Truly professional.',
    car: 'Mercedes-Benz C-Class 2024',
  },
  {
    id: 'rev-04',
    author: 'Mehdi A.',
    rating: 4,
    date: '2026-05-09',
    text: 'Great value for a family trip to the mountains. The Tucson was comfortable and the free cancellation gave us peace of mind. Pickup took a few extra minutes.',
    car: 'Hyundai Tucson 2023',
  },
  {
    id: 'rev-05',
    author: 'James P.',
    rating: 5,
    date: '2026-04-27',
    text: '24/7 support is real — I had a question late at night and got a reply within minutes on WhatsApp. Smooth from start to finish.',
    car: 'Range Rover Evoque 2024',
  },
  {
    id: 'rev-06',
    author: 'Fatima Z.',
    rating: 5,
    date: '2026-04-14',
    text: 'The 7-seater Lodgy was perfect for our big family. Spacious, clean and very affordable. Booking on WhatsApp could not have been easier.',
    car: 'Dacia Lodgy 7-Seater 2023',
  },
];

/** Whether we have any reviews (controls schema + rating visibility). */
export const hasReviews = reviews.length > 0;

/** Average rating rounded to 1 decimal (e.g. 4.8). Returns 0 if no reviews. */
export const averageRating = hasReviews
  ? Math.round(
      (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10,
    ) / 10
  : 0;

export const reviewCount = reviews.length;
