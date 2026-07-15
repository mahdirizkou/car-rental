import type { Car, FaqItem, Review, BlogPost } from '@/types';
import { siteConfig } from '@/data/config';
import { averageRating, reviewCount, hasReviews } from '@/data/reviews';

/**
 * -----------------------------------------------------------------------------
 * STRUCTURED DATA (JSON-LD) BUILDERS
 * -----------------------------------------------------------------------------
 * These return plain objects that get injected as <script type="application/ld+json">
 * (see components/seo/JsonLd.tsx). They help Google understand your business,
 * cars, reviews, FAQs and breadcrumbs — enabling rich results.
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
export function localBusinessSchema() {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    '@id': `${siteConfig.url}/#business`,
    name: siteConfig.brand,
    description: siteConfig.tagline,
    url: siteConfig.url,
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
    areaServed: {
      '@type': 'City',
      name: siteConfig.city,
    },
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
export function carSchema(car: Car) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: car.name,
    image: car.images.map((img) => img.src),
    description: car.description,
    brand: { '@type': 'Brand', name: car.brand },
    category: car.category,
    offers: {
      '@type': 'Offer',
      price: car.pricePerDay,
      priceCurrency: currencyCode(siteConfig.currency),
      availability: car.available
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteConfig.url}/cars/${car.slug}`,
      priceValidUntil: `${new Date().getFullYear() + 1}-12-31`,
      seller: { '@id': `${siteConfig.url}/#business` },
    },
  };
}

/** FAQPage schema from the FAQ list. */
export function faqSchema(items: FaqItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

/** BreadcrumbList schema. Pass an ordered list of {name, path}. */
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
export function reviewsSchema(reviews: Review[]) {
  return reviews.map((r) => ({
    '@context': 'https://schema.org',
    '@type': 'Review',
    reviewRating: {
      '@type': 'Rating',
      ratingValue: r.rating,
      bestRating: 5,
    },
    author: { '@type': 'Person', name: r.author },
    datePublished: r.date,
    reviewBody: r.text,
    itemReviewed: { '@id': `${siteConfig.url}/#business` },
  }));
}

/** Article schema for a blog post. */
export function articleSchema(post: BlogPost) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage.src,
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
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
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
    'DH': 'MAD',
  };
  return map[currency] || currency;
}
