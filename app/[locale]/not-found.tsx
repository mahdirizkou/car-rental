'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isLocale, defaultLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath, demoPath } from '@/i18n';

/**
 * Localized 404 page. `not-found.tsx` doesn't receive route params, so we
 * derive the current locale from the URL path. It sits inside the [locale]
 * layout, which already sets the correct <html lang/dir>.
 */
export default function LocaleNotFound() {
  const pathname = usePathname() || '/';
  const seg = pathname.split('/')[1];
  const locale = (isLocale(seg) ? seg : defaultLocale) as Locale;
  const dict = getDictionary(locale);
  const t = dict.notFound;

  return (
    <section className="container-page py-20 text-center">
      <p className="text-6xl font-extrabold text-primary-600">404</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900 sm:text-3xl">{t.heading}</h1>
      <p className="mx-auto mt-3 max-w-md text-slate-500">{t.text}</p>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {/* Home is the SaaS landing; fleet/contact belong to the demo agency site. */}
        <Link href={localizedPath(locale, '/')} className="btn-primary">{t.backHome}</Link>
        <Link href={demoPath(locale, '/cars')} className="btn-outline">{t.browseFleet}</Link>
        <Link href={demoPath(locale, '/contact')} className="btn-outline">{t.contactUs}</Link>
      </div>
    </section>
  );
}
