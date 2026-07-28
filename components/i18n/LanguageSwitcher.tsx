'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { locales, localeNames, localeShort, isLocale, type Locale } from '@/i18n/config';
import { GlobeIcon, ChevronDownIcon, CheckIcon } from '@/components/ui/icons';

/**
 * Language switcher dropdown. Rewrites the current URL's locale segment and
 * saves the choice in a cookie (read by the middleware) so it sticks. Works on
 * every page because it only swaps the first path segment.
 */
export function LanguageSwitcher({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close on outside click / Escape.
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  function switchTo(next: Locale) {
    // Replace the first segment (the current locale) with the new one.
    const segments = (pathname || '/').split('/');
    if (segments[1] && isLocale(segments[1])) {
      segments[1] = next;
    } else {
      segments.splice(1, 0, next);
    }
    const newPath = segments.join('/') || `/${next}`;
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=${60 * 60 * 24 * 365}`;
    setOpen(false);
    router.push(newPath);
    router.refresh();
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={label}
        className="lang-trigger flex items-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
      >
        <GlobeIcon className="h-4 w-4" />
        <span>{localeShort[locale]}</span>
        <ChevronDownIcon className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="menu"
          className="absolute end-0 z-50 mt-1 min-w-[9rem] overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          {locales.map((loc) => (
            <li key={loc} role="none">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={loc === locale}
                onClick={() => switchTo(loc)}
                className="flex w-full items-center justify-between gap-3 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                lang={loc}
                dir={loc === 'ar' ? 'rtl' : 'ltr'}
              >
                {localeNames[loc]}
                {loc === locale && <CheckIcon className="h-4 w-4 text-primary-600" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
