import type { MetadataRoute } from 'next';
import { siteConfig } from '@/data/config';
import { defaultLocale } from '@/i18n/config';

/** Web app manifest (served at /manifest.webmanifest). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.brand} — Car Rental in ${siteConfig.city}`,
    short_name: siteConfig.brand,
    description: siteConfig.tagline[defaultLocale],
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#2563eb',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
      },
    ],
  };
}
