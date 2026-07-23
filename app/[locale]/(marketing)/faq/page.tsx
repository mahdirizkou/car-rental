import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { faqs } from '@/data/faq';
import { Accordion } from '@/components/ui/Accordion';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema } from '@/lib/jsonld';
import { FinalCta } from '@/components/home/FinalCta';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.faqTitle, vars),
    description: format(meta.faqDesc, vars),
    locale,
    path: '/faq',
  });
}

export default function FaqPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const t = dict.faqPage;

  return (
    <>
      <JsonLd data={faqSchema(faqs, locale)} />

      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.faq },
        ]}
      />

      <section className="container-page pb-8">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t.title}</h1>
          <p className="mt-3 text-slate-500">{t.subtitle}</p>
        </header>

        <div className="mx-auto mt-10 max-w-3xl">
          <Accordion items={faqs} locale={locale} />
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}
