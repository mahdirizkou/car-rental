import type { Metadata } from 'next';
import Link from 'next/link';
import { productConfig } from '@/data/product';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { buildMetadata } from '@/lib/seo';
import { PURCHASABLE_PLANS } from '@/lib/plans';

/**
 * Pricing page at /{locale}/pricing. Phase 8.1 establishes the route; Phase 8.3
 * adds the comparison table, trial banner, JSON-LD and session-aware CTAs.
 */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const t = getDictionary(locale).saas;
  return buildMetadata({
    title: `${t.nav.pricing} — ${productConfig.name}`,
    description: t.footer.tagline,
    locale,
    path: '/pricing',
    siteName: productConfig.name,
  });
}

export default function PricingPage({ params }: { params: { locale: Locale } }) {
  const t = getDictionary(params.locale).saas;

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {t.nav.pricing}
      </h1>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {PURCHASABLE_PLANS.map((plan) => (
          <div
            key={plan.id}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900">{plan.name}</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900">
              ${plan.priceMonthly}
              <span className="text-sm font-medium text-slate-400">/mo</span>
            </p>
            <Link
              href={`/signup?plan=${plan.id}`}
              className="mt-6 block rounded-lg bg-primary-600 px-4 py-2.5 text-center text-sm font-semibold text-white hover:bg-primary-700"
            >
              {t.cta.startTrial}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
