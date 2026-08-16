import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { siteUrl } from '@/lib/site-url';
import type { Locale } from '@/i18n/config';
import { locales, defaultLocale, localeOgLocale } from '@/i18n/config';

/**
 * -----------------------------------------------------------------------------
 * SEO HELPERS
 * -----------------------------------------------------------------------------
 * Builds Next.js Metadata objects (title, description, canonical, hreflang
 * alternates, Open Graph, Twitter cards) from a small set of inputs so every
 * page stays consistent and correctly localized across /en, /fr and /ar.
 * -----------------------------------------------------------------------------
 */

interface PageMetaInput {
  title: string;
  description: string;
  /** Current locale of the page. */
  locale: Locale;
  /**
   * Path WITHOUT the locale prefix, e.g. '' for home, '/cars', or
   * '/cars/rent-dacia-duster-casablanca'.
   */
  path: string;
  /** Optional absolute or /public image for OG/Twitter. */
  image?: string;
  /** Set true on legal/utility pages you don't want indexed. */
  noindex?: boolean;
  /**
   * OG site name. Defaults to the demo agency's brand; the SaaS product pages
   * pass the product name so they never advertise the demo agency.
   */
  siteName?: string;
}

export function buildMetadata({
  title,
  description,
  locale,
  path,
  image,
  noindex,
  siteName,
}: PageMetaInput): Metadata {
  // Resolve per-request so preview deployments get their own host rather than a
  // stale one baked in at build time (see lib/site-url.ts).
  const base = siteUrl();
  const canonical = `${base}/${locale}${path}`;

  // hreflang alternates: one localized URL per language + x-default.
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${base}/${loc}${path}`;
  }
  languages['x-default'] = `${base}/${defaultLocale}${path}`;

  const absoluteImage = image
    ? image.startsWith('http')
      ? image
      : `${base}${image}`
    : undefined;

  const images = absoluteImage
    ? [{ url: absoluteImage, width: 1200, height: 630, alt: title }]
    : undefined;

  return {
    // `absolute` bypasses the layout's title template, since our page titles
    // already include the brand — this prevents a doubled "| Brand" suffix.
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages,
    },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: siteName ?? siteConfig.brand,
      type: 'website',
      locale: localeOgLocale[locale],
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
 * Meta-title template: "Rent {Car Name} in {City} — From {Price}/day"
 * Kept under ~60 chars where possible. (Localized variants are passed in by
 * the car page using the dictionary.)
 */
export function carMetaTitle(carName: string, price: number): string {
  return `Rent ${carName} in ${siteConfig.city} — From ${price} ${siteConfig.currency}/day`;
}
