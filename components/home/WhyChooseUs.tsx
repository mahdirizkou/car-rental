import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format } from '@/i18n';
import { TrustBadges } from '@/components/ui/TrustBadges';
import { Reveal } from '@/components/motion/Reveal';

/**
 * ACT 4 — TRUST.
 *
 * The same four value propositions as before, told as a numbered editorial
 * sequence (01 → 04) instead of four identical boxes. Each row reveals as it
 * enters the viewport, so the argument builds as the visitor scrolls. The
 * trust badges are kept underneath — they do concrete conversion work.
 */
export function WhyChooseUs({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.why;
  const vars = { brand: siteConfig.brand, city: siteConfig.city };

  const points = [
    { title: t.point1Title, text: t.point1Text },
    { title: t.point2Title, text: t.point2Text },
    { title: t.point3Title, text: t.point3Text },
    { title: t.point4Title, text: format(t.point4Text, vars) },
  ];

  return (
    <section className="section bg-bone-50">
      <div className="container-page">
        <Reveal variant="up">
          <div className="max-w-3xl">
            <p className="eyebrow">
              <span className="h-px w-8 bg-primary-600/50" aria-hidden="true" />
              {format(t.eyebrow, vars)}
            </p>
            <h2 className="display-lg mt-5 text-balance text-slate-900">
              {format(t.heading, vars)}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-500">
              {format(t.subtitle, vars)}
            </p>
          </div>
        </Reveal>

        <ol className="mt-16 border-t border-slate-200">
          {points.map((point, i) => (
            <Reveal as="li" key={point.title} variant="up" delay={i * 90} className="block">
              <div className="group grid grid-cols-1 gap-4 border-b border-slate-200 py-9 transition-colors duration-500 sm:grid-cols-[7rem_1fr] sm:gap-10 lg:grid-cols-[9rem_18rem_1fr]">
                <span
                  aria-hidden="true"
                  className="font-display text-4xl font-bold tabular-nums leading-none text-slate-300 transition-colors duration-500 ease-cinematic group-hover:text-primary-600 sm:text-5xl"
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  {point.title}
                </h3>
                <p className="max-w-xl text-sm leading-relaxed text-slate-500 sm:col-start-2 lg:col-start-3">
                  {point.text}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal variant="up" delay={80}>
          <p className="mt-12 font-display text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
            {t.closing}
          </p>
        </Reveal>

        <Reveal variant="up" delay={140} className="mt-12 block">
          <TrustBadges locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}
