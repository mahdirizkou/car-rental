import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/config';
import { getAllCars } from '@/data/cars';
import { getAllPosts } from '@/data/blog';

/**
 * Auto-generated sitemap.xml (served at /sitemap.xml). Next.js turns this into
 * valid XML. It lists every static page plus every car and blog post, so new
 * cars/posts appear automatically once added to the data files.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteConfig.url;
  const now = new Date();

  const staticPaths = [
    '',
    '/cars',
    '/services',
    '/about',
    '/contact',
    '/faq',
    '/blog',
    '/terms',
    '/privacy',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: path === '' || path === '/cars' ? 'daily' : 'weekly',
    priority: path === '' ? 1 : path === '/cars' ? 0.9 : 0.6,
  }));

  const carEntries: MetadataRoute.Sitemap = getAllCars().map((car) => ({
    url: `${base}/cars/${car.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly',
    priority: 0.5,
  }));

  return [...staticEntries, ...carEntries, ...blogEntries];
}
