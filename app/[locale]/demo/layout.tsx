import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { FloatingWhatsApp } from '@/components/booking/FloatingWhatsApp';
import { JsonLd } from '@/components/seo/JsonLd';
import { localBusinessSchema } from '@/lib/jsonld';

/**
 * Chrome for the PLATFORM marketing site (the default agency): sitewide header,
 * footer, floating WhatsApp button, and LocalBusiness JSON-LD. Per-agency
 * storefronts (/{locale}/{slug}) get their own minimal layout instead, so they
 * don't inherit the platform header or the default agency's WhatsApp number.
 */
export default function MarketingLayout({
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
    <>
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
    </>
  );
}
