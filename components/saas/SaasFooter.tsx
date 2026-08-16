import Link from 'next/link';
import { productConfig } from '@/data/product';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath, demoPath, format } from '@/i18n';

/** Footer for the SaaS product site. The demo agency has its own footer. */
export function SaasFooter({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).saas;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2 text-lg font-extrabold text-white">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600"
            >
              💬
            </span>
            {productConfig.name}
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            {t.footer.tagline}
          </p>
        </div>

        <nav aria-label={t.footer.product}>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            {t.footer.product}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href={localizedPath(locale, '/pricing')} className="hover:text-white">
                {t.nav.pricing}
              </Link>
            </li>
            <li>
              <Link href={demoPath(locale, '')} className="hover:text-white">
                {t.footer.demoSite}
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                {t.nav.login}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={t.footer.legal}>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            {t.footer.legal}
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href={demoPath(locale, '/terms')} className="hover:text-white">
                {t.footer.terms}
              </Link>
            </li>
            <li>
              <Link href={demoPath(locale, '/privacy')} className="hover:text-white">
                {t.footer.privacy}
              </Link>
            </li>
            <li>
              <a href={`mailto:${productConfig.email}`} className="hover:text-white">
                {t.footer.contact}
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-slate-800">
        <div className="mx-auto max-w-6xl px-4 py-6 text-xs text-slate-500">
          {format(t.footer.rights, { year, brand: productConfig.name })}
        </div>
      </div>
    </footer>
  );
}
