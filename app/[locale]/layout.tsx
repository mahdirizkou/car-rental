import type { Metadata, Viewport } from 'next';
import { Inter, Sora } from 'next/font/google';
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
import { getDictionary } from '@/i18n/getDictionary';
import { pick } from '@/i18n';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/booking/FloatingWhatsApp';
import { CinematicIntro } from '@/components/motion/CinematicIntro';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { JsonLd } from '@/components/seo/JsonLd';
import { localBusinessSchema } from '@/lib/jsonld';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

/**
 * Display face for headlines, the logo, and prices — a tight modern grotesk
 * that gives the site its automotive-brand voice. Only three weights are
 * loaded, so the typographic hierarchy stays disciplined and the payload small.
 */
const display = Sora({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600', '700'],
  variable: '--font-display',
});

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
  themeColor: '#0a0c0f',
  width: 'device-width',
  initialScale: 1,
};

export default function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!isLocale(params.locale)) notFound();
  const locale = params.locale as Locale;
  const dict = getDictionary(locale);

  return (
    <html
      lang={localeHtmlLang[locale]}
      dir={localeDirection[locale]}
      className={`${inter.variable} ${display.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-white font-sans">
        {/* Scroll reveals start hidden and are shown by JS. Without scripting
            (or in a text-only client) they must never stay invisible. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}.reveal-mask-inner{clip-path:none!important;transform:none!important}`}</style>
        </noscript>

        {/* ~900ms brand curtain — decorative, once per session, reduced-motion safe */}
        <CinematicIntro brand={siteConfig.brand} />

        {/* Sitewide LocalBusiness / AutoRental structured data */}
        <JsonLd data={localBusinessSchema(locale)} />

        {/* Skip link for keyboard & screen-reader users (accessibility) */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-white"
        >
          {dict.header.skipToContent}
        </a>

        <Header locale={locale} />

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <Footer locale={locale} />
        <FloatingWhatsApp locale={locale} />
        <GoogleAnalytics />
      </body>
    </html>
  );
}
