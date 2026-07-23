import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/config';
import { locales } from '@/i18n/config';
import { getAllCars } from '@/lib/cars';
import { getAllPosts } from '@/data/blog';
import { getDefaultAgencyId } from '@/lib/tenant';

/**
 * Auto-generated sitemap.xml (served at /sitemap.xml). Every page is listed once
 * per language (/en/…, /fr/…, /ar/…) with hreflang `alternates` so Google knows
 * the pages are translations of each other. New cars/posts appear automatically.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const now = new Date();

  const staticPaths = ['', '/cars', '/services', '/about', '/contact', '/faq', '/blog'];
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const carPaths = (await getAllCars(await getDefaultAgencyId())).map(
    (car) => `/cars/${car.slug}`,
  );
  const blogPaths = getAllPosts().map((post) => `/blog/${post.slug}`);
  const allPaths = [...staticPaths, ...carPaths, ...blogPaths];

  const entries: MetadataRoute.Sitemap = [];

  for (const path of allPaths) {
    // hreflang alternates: one localized URL per language.
    const languages: Record<string, string> = {};
    for (const loc of locales) languages[loc] = `${base}/${loc}${path}`;

    for (const loc of locales) {
      entries.push({
        url: `${base}/${loc}${path}`,
        lastModified: now,
        changeFrequency: path === '' || path === '/cars' ? 'daily' : 'weekly',
        priority: path === '' ? 1 : path === '/cars' ? 0.9 : 0.7,
        alternates: { languages },
      });
    }
  }

  // Note: legal pages (/terms, /privacy) are intentionally excluded (noindex).
  return entries;
}
