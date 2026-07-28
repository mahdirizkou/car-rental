import type { Metadata } from 'next';
import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { averageRating, reviewCount, hasReviews } from '@/data/reviews';
import { getAllCars } from '@/lib/cars';
import { PageHero } from '@/components/layout/PageHero';
import { TrustBadges } from '@/components/ui/TrustBadges';
import { FinalCta } from '@/components/home/FinalCta';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.aboutTitle, vars),
    description: format(meta.aboutDesc, vars),
    locale,
    path: '/about',
  });
}

export default async function AboutPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const t = dict.about;
  const vars = { brand: siteConfig.brand, city: siteConfig.city };

  const stats = [
    { value: `${(await getAllCars()).length}+`, label: t.statCars },
    hasReviews ? { value: averageRating.toFixed(1), label: t.statRating } : { value: '24/7', label: t.statSupport },
    hasReviews ? { value: `${reviewCount}+`, label: t.statCustomers } : { value: '100%', label: t.statInsured },
    { value: '0', label: t.statNoFees },
  ];

  return (
    <>
      <PageHero
        crumbs={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.about },
        ]}
        title={format(t.title, vars)}
      />

      <section className="container-page py-14 sm:py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <div className="space-y-4 leading-relaxed text-slate-600">
              <p>{format(t.p1, vars)}</p>
              <p>{format(t.p2, vars)}</p>
              <p>{format(t.p3, vars)}</p>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
            <Image
              src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
              alt={format(t.imageAlt, vars)}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Stats */}
        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-slate-200 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-white p-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {s.label}
              </dt>
              <dd className="mt-2 font-display text-3xl font-bold tabular-nums text-slate-900">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Values / trust */}
        <div className="mt-14">
          <h2 className="heading-2 text-center">{t.countOn}</h2>
          <div className="mt-8">
            <TrustBadges locale={locale} />
          </div>
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}
