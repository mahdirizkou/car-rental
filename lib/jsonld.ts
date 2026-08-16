import type { Car, FaqItem, Review, BlogPost } from '@/types';
import { siteConfig } from '@/data/config';
import { averageRating, reviewCount, hasReviews } from '@/data/reviews';
import type { Locale } from '@/i18n/config';
import { pick } from '@/i18n';

/**
 * -----------------------------------------------------------------------------
 * STRUCTURED DATA (JSON-LD) BUILDERS
 * -----------------------------------------------------------------------------
 * These return plain objects injected as <script type="application/ld+json">.
 * They take the current `locale` so the text Google reads matches the page's
 * language.
 * -----------------------------------------------------------------------------
 */

const fullAddress = {
  '@type': 'PostalAddress',
  streetAddress: siteConfig.address.street,
  addressLocality: siteConfig.address.city,
  postalCode: siteConfig.address.postalCode,
  addressCountry: siteConfig.address.country,
};

const openingHoursSpec = siteConfig.openingHours.map((h) => ({
  '@type': 'OpeningHoursSpecification',
  dayOfWeek: h.day,
  opens: h.open,
  closes: h.close,
}));

/** Sitewide AutoRental / LocalBusiness schema. */
export function localBusinessSchema(locale: Locale) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    '@id': `${siteConfig.url}/#business`,
    name: siteConfig.brand,
    description: pick(siteConfig.tagline, locale),
    // The demo agency site lives under /{locale}/demo (the SaaS landing owns /{locale}).
    url: `${siteConfig.url}/${locale}/demo`,
    telephone: siteConfig.phone,
    email: siteConfig.email,
    image: `${siteConfig.url}${siteConfig.ogImage}`,
    priceRange: '$$',
    address: fullAddress,
    geo: {
      '@type': 'GeoCoordinates',
      latitude: siteConfig.address.latitude,
      longitude: siteConfig.address.longitude,
    },
    openingHoursSpecification: openingHoursSpec,
    areaServed: { '@type': 'City', name: siteConfig.city },
    sameAs: Object.values(siteConfig.social).filter(Boolean),
  };

  if (hasReviews) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: averageRating,
      reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

/** Car / Product + Offer schema for a car detail page. */
export function carSchema(car: Car, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: car.name,
    image: car.images.map((img) => img.src),
    description: pick(car.description, locale),
    brand: { '@type': 'Brand', name: car.brand },
    category: car.category,
    offers: {
      '@type': 'Offer',
      price: car.pricePerDay,
      priceCurrency: currencyCode(siteConfig.currency),
      availability: car.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteConfig.url}/${locale}/demo/cars/${car.slug}`,
      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
      seller: { '@id': `${siteConfig.url}/#business` },
    },
  };
}

/** FAQPage schema from the FAQ list. */
export function faqSchema(items: FaqItem[], locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: pick(f.question, locale),
      acceptedAnswer: { '@type': 'Answer', text: pick(f.answer, locale) },
    })),
  };
}

/** BreadcrumbList schema. Pass an ordered list of {name, path} (path includes locale). */
export function breadcrumbSchema(crumbs: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: `${siteConfig.url}${c.path}`,
    })),
  };
}

/** Individual Review schema objects (only used when real reviews exist). */
export function reviewsSchema(reviews: Review[], locale: Locale) {
  return reviews.map((r) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
    author: { '@type': 'Person', name: r.author },
    datePublished: r.date,
    reviewBody: pick(r.text, locale),
    itemReviewed: { '@id': `${siteConfig.url}/#business` },
  }));
}

/** Article schema for a blog post. */
export function articleSchema(post: BlogPost, locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: pick(post.title, locale),
    description: pick(post.excerpt, locale),
    image: post.coverImage.src,
    inLanguage: locale,
    datePublished: post.date,
    dateModified: post.date,
    author: { '@type': 'Organization', name: post.author },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.brand,
      logo: {
        '@type': 'ImageObject',
        url: `${siteConfig.url}${siteConfig.ogImage}`,
      },
    },
    mainEntityOfPage: `${siteConfig.url}/${locale}/demo/blog/${post.slug}`,
  };
}

/**
 * Map a currency symbol to an ISO 4217 code for schema (which requires codes).
 * Extend this map if you change the currency in config.
 */
function currencyCode(currency: string): string {
  const map: Record<string, string> = {
    MAD: 'MAD',
    '€': 'EUR',
    $: 'USD',
    '£': 'GBP',
    AED: 'AED',
    DH: 'MAD',
  };
  return map[currency] || currency;
}
