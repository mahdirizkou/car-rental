import Link from 'next/link';
import { faqs } from '@/data/faq';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath } from '@/i18n';
import { Accordion } from '@/components/ui/Accordion';
import { Reveal } from '@/components/motion/Reveal';

/**
 * Homepage FAQ preview — shows the first few questions and links to the full
 * /faq page (which carries the FAQPage schema). Laid out as a two-column
 * editorial block so the answers get room to breathe.
 */
export function FaqSection({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.faqSection;
  const preview = faqs.slice(0, 6);

  return (
    <section className="section bg-white">
      <div className="container-page grid grid-cols-1 gap-12 lg:grid-cols-[22rem_1fr] lg:gap-20">
        <Reveal variant="up">
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">
              <span className="h-px w-8 bg-primary-600/50" aria-hidden="true" />
              {t.eyebrow}
            </p>
            <h2 className="display-lg mt-5 text-slate-900">{t.heading}</h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-500">{t.subtitle}</p>
            <p className="mt-6 text-sm text-slate-500">
              {t.still}{' '}
              <Link
                href={localizedPath(locale, '/faq')}
                className="link-underline font-semibold text-primary-600"
              >
                {t.seeAll}
              </Link>
            </p>
          </div>
        </Reveal>

        <Reveal variant="up" delay={120}>
          <Accordion items={preview} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}
