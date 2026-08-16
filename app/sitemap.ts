import type { MetadataRoute } from 'next';
import { locales } from '@/i18n/config';
import { getAllCars } from '@/lib/cars';
import { getAllPosts } from '@/data/blog';
import { getDefaultAgencyId } from '@/lib/tenant';
import { siteUrl } from '@/lib/site-url';

/**
 * Auto-generated sitemap.xml (served at /sitemap.xml). Every page is listed once
 * per language (/en/…, /fr/…, /ar/…) with hreflang `alternates` so Google knows
 * the pages are translations of each other.
 *
 * Two tiers (v3 Phase 8):
 *   - SaaS product pages at /{locale} and /{locale}/pricing — what we actually
 *     sell, so highest priority.
 *   - The demo agency site under /{locale}/demo/** — a showcase, so lower
 *     priority; it must not outrank the product.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const now = new Date();

  // Phase 6 note: the demo site renders the default agency's fleet.
  const cars = await getAllCars(await getDefaultAgencyId());

  const entries: MetadataRoute.Sitemap = [];

  const add = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
  ) => {
    // hreflang alternates: one localized URL per language.
    const languages: Record<string, string> = {};
    for (const loc of locales) languages[loc] = `${base}/${loc}${path}`;

    for (const loc of locales) {
      entries.push({
        url: `${base}/${loc}${path}`,
        lastModified: now,
        changeFrequency,
        priority,
        alternates: { languages },
      });
    }
  };

  /* ----------------------------- SaaS product ---------------------------- */
  add('', 1, 'weekly');
  add('/pricing', 0.9, 'weekly');

  /* ------------------------- Demo agency showcase ------------------------ */
  add('/demo', 0.6, 'weekly');
  add('/demo/cars', 0.6, 'daily');
  for (const path of ['/services', '/about', '/contact', '/faq', '/blog']) {
    add(`/demo${path}`, 0.4, 'weekly');
  }
  for (const car of cars) add(`/demo/cars/${car.slug}`, 0.5, 'weekly');
  for (const post of getAllPosts()) add(`/demo/blog/${post.slug}`, 0.4, 'weekly');

  // Note: legal pages (/demo/terms, /demo/privacy) are intentionally excluded.
  return entries;
}
