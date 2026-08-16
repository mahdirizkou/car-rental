import Link from 'next/link';
import { productConfig } from '@/data/product';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath, demoPath } from '@/i18n';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';

/**
 * Header for the SaaS product site (landing + pricing). Deliberately distinct
 * from components/layout/Header.tsx, which belongs to the demo agency site.
 *
 * Server component: the only interactive part is the language switcher, which is
 * its own client component. No mobile menu JS — the nav collapses to the actions
 * that matter on a phone (Pricing + Start trial) instead of hiding behind a
 * hamburger.
 */
export function SaasHeader({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).saas;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <Link
          href={localizedPath(locale, '')}
          aria-label={t.nav.homeAria}
          className="flex flex-shrink-0 items-center gap-2 rounded-lg text-lg font-extrabold text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-base text-white"
          >
            💬
          </span>
          {productConfig.name}
        </Link>

        <nav aria-label={productConfig.name} className="ms-auto flex items-center gap-1 sm:gap-2">
          <Link
            href={`${localizedPath(locale, '')}#features`}
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:block"
          >
            {t.nav.product}
          </Link>
          <Link
            href={localizedPath(locale, '/pricing')}
            className="rounded-lg px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:px-3"
          >
            {t.nav.pricing}
          </Link>
          <Link
            href={demoPath(locale, '')}
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 md:block"
          >
            {t.nav.demo}
          </Link>

          <LanguageSwitcher locale={locale} label={getDictionary(locale).header.changeLanguage} />

          <Link
            href="/login"
            className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:block"
          >
            {t.nav.login}
          </Link>
          <Link
            href="/signup?plan=pro"
            className="flex-shrink-0 rounded-lg bg-primary-600 px-3 py-2 text-sm font-semibold text-white hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 sm:px-4"
          >
            {t.nav.startTrial}
          </Link>
        </nav>
      </div>
    </header>
  );
}
