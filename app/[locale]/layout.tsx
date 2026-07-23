import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import { notFound } from 'next/navigation';
import '../globals.css';
import { siteConfig } from '@/data/config';
import {
  locales,
  localeDirection,
  localeHtmlLang,
  isLocale,
  type Locale,
} from '@/i18n/config';
import { pick } from '@/i18n';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

/** Pre-render one copy of the site per language. */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const tagline = pick(siteConfig.tagline, locale);
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.brand} — Car Rental in ${siteConfig.city}`,
      template: `%s | ${siteConfig.brand}`,
    },
    description: tagline,
    applicationName: siteConfig.brand,
    authors: [{ name: siteConfig.brand }],
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: '#2563eb',
  width: 'device-width',
  initialScale: 1,
};

/**
 * Shared root for every localized route: supplies <html>/<body> with the correct
 * lang/dir, plus analytics. The marketing chrome (header/footer) lives in
 * (marketing)/layout.tsx and each agency storefront brings its own chrome, so
 * this layout stays neutral for both.
 */
export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;

  return (
    <html
      lang={localeHtmlLang[locale]}
      dir={localeDirection[locale]}
      className={inter.variable}
    >
      <body className="flex min-h-screen flex-col font-sans">
        {children}
        <GoogleAnalytics />
      </body>
    </html>
  );
}
