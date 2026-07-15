'use client';

import { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { localizedPath } from '@/i18n';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { LanguageSwitcher } from '@/components/i18n/LanguageSwitcher';
import { PhoneIcon, MenuIcon, CloseIcon } from '@/components/ui/icons';

/**
 * Sticky site header: logo, primary navigation, phone number, WhatsApp CTA, and
 * the language switcher. Collapses into an accessible mobile menu on small
 * screens. Uses logical properties (start/end) so it mirrors correctly in RTL.
 */
export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: localizedPath(locale, '/cars'), label: dict.nav.fleet },
    { href: localizedPath(locale, '/services'), label: dict.nav.services },
    { href: localizedPath(locale, '/about'), label: dict.nav.about },
    { href: localizedPath(locale, '/blog'), label: dict.nav.blog },
    { href: localizedPath(locale, '/faq'), label: dict.nav.faq },
    { href: localizedPath(locale, '/contact'), label: dict.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href={localizedPath(locale, '/')}
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900"
          aria-label={`${siteConfig.brand} — ${dict.header.homeAria}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">🚗</span>
          <span>{siteConfig.brand}</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-slate-600 transition-colors hover:text-primary-600">
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 md:flex">
          <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary-600">
            <PhoneIcon className="h-4 w-4" />
            {siteConfig.phone}
          </a>
          <LanguageSwitcher locale={locale} label={dict.header.changeLanguage} />
          <WhatsAppButton
            message={genericInquiryMessage(dict.wa)}
            label={dict.header.whatsappCta}
            trackingName="header-cta"
            trackingLocation="header"
            className="btn-whatsapp !px-4 !py-2"
          />
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-1 md:hidden">
          <LanguageSwitcher locale={locale} label={dict.header.changeLanguage} />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? dict.header.closeMenu : dict.header.openMenu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="animate-fade-in border-t border-slate-200 bg-white md:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-base font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-4">
              <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 px-3 text-sm font-semibold text-slate-700">
                <PhoneIcon className="h-4 w-4" />
                {siteConfig.phone}
              </a>
              <WhatsAppButton
                message={genericInquiryMessage(dict.wa)}
                label={dict.header.whatsappCta}
                trackingName="header-cta"
                trackingLocation="mobile-menu"
                className="btn-whatsapp w-full"
              />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
