import Link from 'next/link';
import { faqs } from '@/data/faq';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath } from '@/i18n';
import { Accordion } from '@/components/ui/Accordion';

/**
 * Homepage FAQ preview — shows the first few questions and links to the full
 * /faq page (which carries the FAQPage schema).
 */
export function FaqSection({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).faqSection;
  const preview = faqs.slice(0, 6);

  return (
    <section className="section bg-slate-50">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="heading-2">{t.heading}</h2>
          <p className="mt-3 text-slate-500">{t.subtitle}</p>
        </div>

        <div className="mx-auto mt-8 max-w-3xl">
          <Accordion items={preview} locale={locale} />
          <p className="mt-6 text-center text-sm text-slate-500">
            {t.still}{' '}
            <Link href={localizedPath(locale, '/faq')} className="font-semibold text-primary-600 hover:underline">
              {t.seeAll}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
