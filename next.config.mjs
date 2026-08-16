/** @type {import('next').NextConfig} */

// Locales that prefix every public URL (kept in sync with i18n/config.ts).
const LOCALES = ['en', 'fr', 'ar'];

// v3 Phase 8: the demo agency site moved from /{locale}/… to /{locale}/demo/…
// so the SaaS landing page could own /{locale}. These are the old public URLs
// that may already be indexed or shared; each gets a permanent redirect.
const DEMO_PATHS = [
  'cars',
  'services',
  'about',
  'blog',
  'faq',
  'contact',
  'terms',
  'privacy',
];

const nextConfig = {
  reactStrictMode: true,
  images: {
    // Serve modern formats for better Core Web Vitals scores.
    formats: ['image/avif', 'image/webp'],
    // Seed data uses Unsplash placeholder photos. Replace/extend this list
    // when you host your own car images on a CDN or in /public.
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  async redirects() {
    const rules = [];
    for (const locale of LOCALES) {
      for (const path of DEMO_PATHS) {
        // The section index, e.g. /en/cars → /en/demo/cars
        rules.push({
          source: `/${locale}/${path}`,
          destination: `/${locale}/demo/${path}`,
          permanent: true,
        });
        // Everything beneath it, e.g. /en/cars/rent-clio → /en/demo/cars/rent-clio
        rules.push({
          source: `/${locale}/${path}/:slug*`,
          destination: `/${locale}/demo/${path}/:slug*`,
          permanent: true,
        });
      }
    }
    return rules;
  },
};

export default nextConfig;
