import { notFound } from 'next/navigation';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { SaasHeader } from '@/components/saas/SaasHeader';
import { SaasFooter } from '@/components/saas/SaasFooter';

/**
 * Chrome for the SAAS PRODUCT site (landing + pricing) at /{locale} and
 * /{locale}/pricing. The demo agency site (/{locale}/demo) and tenant
 * storefronts (/{locale}/{slug}) each bring their own chrome, so none of the
 * three ever borrows another's branding.
 */
export default function SaasLayout({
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
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-white"
      >
        {dict.header.skipToContent}
      </a>

      <SaasHeader locale={locale} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SaasFooter locale={locale} />
    </>
  );
}
