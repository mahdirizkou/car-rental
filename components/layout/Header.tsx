'use client';

import { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { PhoneIcon, MenuIcon, CloseIcon } from '@/components/ui/icons';

const navLinks = [
  { href: '/cars', label: 'Our Fleet' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/blog', label: 'Blog' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

/**
 * Sticky site header: logo, primary navigation, phone number, and a WhatsApp
 * CTA. Collapses into an accessible mobile menu below the `md` breakpoint.
 */
export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900"
          aria-label={`${siteConfig.brand} home`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">
            🚗
          </span>
          <span>{siteConfig.brand}</span>
        </Link>

        {/* Desktop nav */}
        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Primary navigation"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-slate-600 transition-colors hover:text-primary-600"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <a
            href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary-600"
          >
            <PhoneIcon className="h-4 w-4" />
            {siteConfig.phone}
          </a>
          <WhatsAppButton
            message={genericInquiryMessage()}
            label="WhatsApp us"
            trackingName="header-cta"
            trackingLocation="header"
            className="btn-whatsapp !px-4 !py-2"
          />
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          id="mobile-menu"
          className="animate-fade-in border-t border-slate-200 bg-white md:hidden"
        >
          <nav
            className="container-page flex flex-col gap-1 py-4"
            aria-label="Mobile navigation"
          >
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
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
                className="flex items-center gap-2 px-3 text-sm font-semibold text-slate-700"
              >
                <PhoneIcon className="h-4 w-4" />
                {siteConfig.phone}
              </a>
              <WhatsAppButton
                message={genericInquiryMessage()}
                label="WhatsApp us"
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
