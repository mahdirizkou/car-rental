/**
 * -----------------------------------------------------------------------------
 * SHARED TYPE DEFINITIONS
 * -----------------------------------------------------------------------------
 * These describe the shape of the data used across the site. You normally do
 * not need to touch this file to add cars — just follow the shape in
 * `data/cars.ts`. TypeScript will warn you if a required field is missing.
 *
 * The site is trilingual (English / French / Arabic). Any text a visitor reads
 * is a `LocalizedText` object: { en: '…', fr: '…', ar: '…' }. Lists of text use
 * `LocalizedList`: { en: ['…'], fr: ['…'], ar: ['…'] }. See i18n/index.ts.
 * -----------------------------------------------------------------------------
 */

export type { LocalizedText, LocalizedList } from '@/i18n';
import type { LocalizedText, LocalizedList } from '@/i18n';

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
  /** Descriptive alt text per language — important for SEO and accessibility. */
  alt: LocalizedText;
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
  /** Short marketing blurb shown on the detail page (per language). */
  description: LocalizedText;
  /** Bullet-point highlights shown on the detail page (per language). */
  highlights: LocalizedList;
}

export interface Review {
  id: string;
  author: string;
  /** 1–5 */
  rating: number;
  date: string; // ISO date, e.g. "2026-06-12"
  text: LocalizedText;
  /** Optional: which car / service they rented (proper name, not translated). */
  car?: string;
}

export interface FaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface Service {
  id: string;
  title: LocalizedText;
  slug: string;
  icon: string; // emoji or short label used by the icon renderer
  shortDescription: LocalizedText;
  description: LocalizedText;
  features: LocalizedList;
}

export interface BlogPost {
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  /** ISO date */
  date: string;
  author: string;
  coverImage: CarImage;
  /** Paragraphs of body copy per language (kept plain for easy editing). */
  content: LocalizedList;
  /** Estimated reading time in minutes. */
  readingTime: number;
}
