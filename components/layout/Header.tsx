"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { siteConfig } from "@/data/config";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { localizedPath } from "@/i18n";
import { genericInquiryMessage } from "@/lib/whatsapp";
import { WhatsAppButton } from "@/components/booking/WhatsAppButton";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { Magnetic } from "@/components/motion/Magnetic";
import {
  PhoneIcon,
  MenuIcon,
  CloseIcon,
  ChevronRightIcon,
} from "@/components/ui/icons";

/**
 * Sticky site header. Over a hero it starts fully transparent and integrated
 * into the image; once the hero scrolls past (an IntersectionObserver on
 * `#hero-sentinel`, so no scroll handler ever reads layout) it fades into a
 * blurred, readable bar. Pages without a hero get the solid bar immediately.
 * Mobile collapses into a full-screen menu with a staggered reveal.
 *
 * Uses logical properties (start/end) so it mirrors correctly in RTL.
 */
export function Header({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const [open, setOpen] = useState(false);
  const [transparent, setTransparent] = useState(false);

  // Transparent only while the hero sentinel is in view.
  useEffect(() => {
    const sentinel = document.getElementById("hero-sentinel");
    if (!sentinel) return;

    setTransparent(true);
    const observer = new IntersectionObserver(
      ([entry]) => setTransparent(entry.isIntersecting),
      { rootMargin: "-20% 0px 0px 0px" },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  // Lock scrolling behind the mobile menu + close it on Escape.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const navLinks = [
    { href: localizedPath(locale, "/cars"), label: dict.nav.fleet },
    { href: localizedPath(locale, "/services"), label: dict.nav.services },
    { href: localizedPath(locale, "/about"), label: dict.nav.about },
    { href: localizedPath(locale, "/blog"), label: dict.nav.blog },
    { href: localizedPath(locale, "/faq"), label: dict.nav.faq },
    { href: localizedPath(locale, "/contact"), label: dict.nav.contact },
  ];

  const light = transparent && !open;

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-[background-color,border-color] duration-500 ease-cinematic ${
          light
            ? "on-dark border-b border-transparent bg-transparent"
            : "border-b border-slate-200/80 bg-white/85 backdrop-blur-xl"
        }`}
      >
        <div className="container-page flex h-[var(--header-height)] items-center justify-between gap-4">
          {/* Logo */}
          <Link
            href={localizedPath(locale, "/")}
            className={`flex items-center gap-2.5 font-display text-base font-bold uppercase tracking-[0.14em] transition-colors duration-500 ${
              light ? "text-white" : "text-slate-900"
            }`}
            aria-label={`${siteConfig.brand} — ${dict.header.homeAria}`}
          >
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-full text-sm transition-colors duration-500 ${
                light
                  ? "bg-white/10 ring-1 ring-inset ring-white/25"
                  : "bg-primary-600 text-white"
              }`}
              aria-hidden="true"
            >
              🚗
            </span>
            <span>{siteConfig.brand}</span>
          </Link>

          {/* Desktop nav */}
          <nav
            className="hidden items-center gap-7 lg:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`link-underline text-[0.8rem] font-medium uppercase tracking-[0.1em] transition-colors duration-300 ${
                  light
                    ? "text-white/75 hover:text-white"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
              href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
              className={`flex items-center gap-1.5 text-sm font-semibold transition-colors duration-300 ${
                light
                  ? "text-white/80 hover:text-white"
                  : "text-slate-700 hover:text-primary-600"
              }`}
            >
              <PhoneIcon className="h-4 w-4" />
              {siteConfig.phone}
            </a>
            <LanguageSwitcher
              locale={locale}
              label={dict.header.changeLanguage}
            />
            <Magnetic strength={5}>
              <WhatsAppButton
                message={genericInquiryMessage(dict.wa)}
                label={dict.header.whatsappCta}
                trackingName="header-cta"
                trackingLocation="header"
                className="btn-whatsapp !px-5 !py-2.5"
              />
            </Magnetic>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-1 lg:hidden">
            <LanguageSwitcher
              locale={locale}
              label={dict.header.changeLanguage}
            />
            <button
              type="button"
              className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
                light
                  ? "text-white hover:bg-white/10"
                  : "text-slate-800 hover:bg-slate-100"
              }`}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? dict.header.closeMenu : dict.header.openMenu}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
                <CloseIcon className="h-6 w-6" />
              ) : (
                <MenuIcon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu — full-screen cinematic panel.
          Rendered OUTSIDE <header>: the header's backdrop-blur creates a
          containing block, which would collapse a fixed child to its height. */}
      {open && (
        <div
          id="mobile-menu"
          className="on-dark fixed inset-x-0 bottom-0 top-[var(--header-height)] z-50 animate-overlay-in overflow-y-auto bg-ink-950/[0.98] backdrop-blur-xl lg:hidden"
        >
          <nav
            className="container-page flex flex-col py-6"
            aria-label="Mobile"
          >
            {navLinks.map((link, i) => (
              <Link
                key={link.href}
                href={link.href}
                className="group flex items-center justify-between border-b border-white/10 py-4 font-display text-2xl font-semibold tracking-tight text-white"
                style={{
                  animation: `fade-in 0.5s cubic-bezier(0.16,1,0.3,1) ${60 + i * 45}ms both`,
                }}
                onClick={() => setOpen(false)}
              >
                {link.label}
                <ChevronRightIcon className="rtl-flip h-5 w-5 text-white/30 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            ))}

            <div className="mt-8 flex flex-col gap-4">
              <WhatsAppButton
                message={genericInquiryMessage(dict.wa)}
                label={dict.common.bookOnWhatsApp}
                trackingName="header-cta"
                trackingLocation="mobile-menu"
                className="btn-whatsapp w-full py-4 text-base"
              />
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                className="flex items-center justify-center gap-2 text-sm font-semibold text-white/70"
              >
                <PhoneIcon className="h-4 w-4" />
                {siteConfig.phone}
              </a>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
