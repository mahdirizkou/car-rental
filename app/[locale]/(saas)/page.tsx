import type { Metadata } from 'next';
import Link from 'next/link';
import { productConfig } from '@/data/product';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath, demoPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';

/**
 * SaaS landing page at /{locale}. Phase 8.1 establishes the route; Phase 8.2
 * fills in the full section stack (hero, WhatsApp thread, features, how it
 * works, pricing preview, FAQ, final CTA).
 */
export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const t = getDictionary(locale).saas;
  return buildMetadata({
    title: `${productConfig.name} — ${t.footer.tagline}`,
    description: t.footer.tagline,
    locale,
    path: '',
    siteName: productConfig.name,
  });
}

export default function SaasLandingPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const t = getDictionary(locale).saas;

  return (
    <section className="mx-auto max-w-6xl px-4 py-20">
      <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
        {productConfig.name}
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-600">{t.footer.tagline}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/signup?plan=pro"
          className="rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white hover:bg-primary-700"
        >
          {t.cta.startTrial}
        </Link>
        <Link
          href={demoPath(locale, '')}
          className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          {t.cta.seeDemo}
        </Link>
      </div>
      <p className="mt-3 text-sm text-slate-500">{t.cta.noCard}</p>
      <p className="mt-10">
        <Link
          href={localizedPath(locale, '/pricing')}
          className="text-sm font-semibold text-primary-600 hover:underline"
        >
          {t.cta.comparePlans} →
        </Link>
      </p>
    </section>
  );
}
