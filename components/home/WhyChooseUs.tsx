import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format } from '@/i18n';
import { TrustBadges } from '@/components/ui/TrustBadges';

/**
 * "Why choose us" section: value props plus the reusable trust badges.
 */
export function WhyChooseUs({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).why;
  const vars = { brand: siteConfig.brand, city: siteConfig.city };

  const points = [
    { emoji: '⚡', title: t.point1Title, text: t.point1Text },
    { emoji: '💬', title: t.point2Title, text: t.point2Text },
    { emoji: '🚙', title: t.point3Title, text: t.point3Text },
    { emoji: '📍', title: t.point4Title, text: format(t.point4Text, vars) },
  ];

  return (
    <section className="section bg-slate-50">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="heading-2">{format(t.heading, vars)}</h2>
          <p className="mt-3 text-slate-500">{format(t.subtitle, vars)}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div key={p.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <div className="text-3xl" aria-hidden="true">
                {p.emoji}
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">{p.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <TrustBadges locale={locale} />
        </div>
      </div>
    </section>
  );
}
