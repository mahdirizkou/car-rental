/**
 * -----------------------------------------------------------------------------
 * SHARED TYPE DEFINITIONS
 * -----------------------------------------------------------------------------
 * These describe the shape of the data used across the site. You normally do
 * not need to touch this file to add cars — just follow the shape in
 * `data/cars.ts`. TypeScript will warn you if a required field is missing.
 * -----------------------------------------------------------------------------
 */

export type CarCategory = 'economy' | 'suv' | 'luxury' | 'van';
export type Transmission = 'manual' | 'automatic';
export type FuelType = 'petrol' | 'diesel' | 'hybrid' | 'electric';

/**
 * Tiered daily pricing. The price per day gets cheaper the longer the rental.
 * `pricePerDay` on the Car is the headline (1–3 day) price.
 */
export interface TieredPricing {
  /** Price/day for rentals of 1 to 3 days. */
  days1to3: number;
  /** Price/day for rentals of 4 to 7 days. */
  days4to7: number;
  /** Price/day for rentals of 8 days or more. */
  days8plus: number;
}

export interface CarImage {
  /** Image URL (remote CDN or a path inside /public). */
  src: string;
  /** Descriptive alt text — important for SEO and accessibility. */
  alt: string;
}

export interface Car {
  /** Unique id. Keep it stable; used as a React key. */
  id: string;
  /** URL slug, keyword-rich. e.g. "rent-dacia-duster-casablanca" */
  slug: string;
  /** Display name, e.g. "Dacia Duster 2024" */
  name: string;
  brand: string;
  category: CarCategory;
  /** First image is used as the card thumbnail and OG image. */
  images: CarImage[];
  /** Headline price/day (equals tieredPricing.days1to3). */
  pricePerDay: number;
  tieredPricing: TieredPricing;
  transmission: Transmission;
  fuel: FuelType;
  seats: number;
  doors: number;
  /** Number of large luggage bags that fit in the boot. */
  luggage: number;
  /** Has air conditioning. */
  ac: boolean;
  year: number;
  /** Show on the homepage "Featured cars" section. */
  featured: boolean;
  /** Available for booking (false hides the book button / shows "unavailable"). */
  available: boolean;
  /** Short marketing blurb shown on the detail page. */
  description: string;
  /** Bullet-point highlights shown on the detail page. */
  highlights: string[];
}

export interface Review {
  id: string;
  author: string;
  /** 1–5 */
  rating: number;
  date: string; // ISO date, e.g. "2026-06-12"
  text: string;
  /** Optional: which car / service they rented. */
  car?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface Service {
  id: string;
  title: string;
  slug: string;
  icon: string; // emoji or short label used by the icon renderer
  shortDescription: string;
  description: string;
  features: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date */
  date: string;
  author: string;
  coverImage: CarImage;
  /** Simple paragraphs of body copy (kept plain for easy editing). */
  content: string[];
  /** Estimated reading time in minutes. */
  readingTime: number;
}
