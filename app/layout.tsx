import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { siteConfig } from '@/data/config';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/booking/FloatingWhatsApp';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { JsonLd } from '@/components/seo/JsonLd';
import { localBusinessSchema } from '@/lib/jsonld';

// Optimized, self-hosted font (no layout shift, good Core Web Vitals).
const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

/**
 * Sitewide default metadata. Individual pages override title/description via
 * their own `metadata` export or `generateMetadata`. `metadataBase` makes all
 * relative OG image URLs absolute.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.brand} — Car Rental in ${siteConfig.city}`,
    template: `%s | ${siteConfig.brand}`,
  },
  description: siteConfig.tagline,
  applicationName: siteConfig.brand,
  keywords: [
    `car rental ${siteConfig.city}`,
    `rent a car ${siteConfig.city}`,
    'cheap car hire',
    'airport car rental',
    'SUV rental',
    'luxury car rental',
  ],
  authors: [{ name: siteConfig.brand }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: siteConfig.brand,
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Default language is English (LTR). The `lang`/`dir` attributes below are the
  // single switch to flip when you enable French or Arabic (RTL) later.
  return (
    <html lang="en" dir="ltr" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans">
        {/* Sitewide LocalBusiness / AutoRental structured data */}
        <JsonLd data={localBusinessSchema()} />

        {/* Skip link for keyboard & screen-reader users (accessibility) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>

        <Header />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer />
        <FloatingWhatsApp />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
