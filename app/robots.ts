import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/config';

/**
 * Auto-generated robots.txt (served at /robots.txt). Allows all crawlers and
 * points them to the sitemap.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
