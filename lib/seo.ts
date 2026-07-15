import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';

/**
 * -----------------------------------------------------------------------------
 * SEO HELPERS
 * -----------------------------------------------------------------------------
 * Builds Next.js Metadata objects (title, description, canonical, Open Graph,
 * Twitter cards) from a small set of inputs so every page stays consistent.
 * -----------------------------------------------------------------------------
 */

interface PageMetaInput {
  title: string;
  description: string;
  /** Path only, e.g. "/cars" or "/cars/rent-dacia-duster-casablanca". */
  path: string;
  /** Optional absolute or /public image for OG/Twitter. */
  image?: string;
  /** Set true on legal/utility pages you don't want indexed. */
  noindex?: boolean;
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  noindex,
}: PageMetaInput): Metadata {
  const url = `${siteConfig.url}${path}`;

  // If a page provides its own image (e.g. a car photo), use it. Otherwise we
  // leave `images` undefined so Next.js falls back to the generated default
  // from app/opengraph-image.tsx.
  const absoluteImage = image
    ? image.startsWith('http')
      ? image
      : `${siteConfig.url}${image}`
    : undefined;

  const images = absoluteImage
    ? [{ url: absoluteImage, width: 1200, height: 630, alt: title }]
    : undefined;

  return {
    title,
    description,
    alternates: {
      canonical: url,
    },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.brand,
      type: 'website',
      locale: 'en_US',
      ...(images ? { images } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(absoluteImage ? { images: [absoluteImage] } : {}),
    },
  };
}

/**
 * Meta-title template: "Rent {Car Name} in {City} — From {Price}/day | {Brand}"
 * Kept under ~60 chars where possible.
 */
export function carMetaTitle(carName: string, price: number): string {
  return `Rent ${carName} in ${siteConfig.city} — From ${price} ${siteConfig.currency}/day`;
}
