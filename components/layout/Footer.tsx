import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { getCategories } from '@/lib/cars';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { genericInquiryMessage, buildWhatsAppLink } from '@/lib/whatsapp';
import { Reveal } from '@/components/motion/Reveal';
import {
  PhoneIcon,
  MailIcon,
  MapPinIcon,
  WhatsAppIcon,
  ChevronRightIcon,
} from '@/components/ui/icons';

/**
 * Site footer — the last frame of the experience. Opens with one large
 * statement and the WhatsApp CTA, then the practical layer: NAP (name,
 * address, phone — kept consistent for local SEO), quick links, category links
 * (internal linking), and legal.
 */
export async function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  const categories = await getCategories();

  const columns = [
    {
      heading: dict.footer.company,
      links: [
        { href: localizedPath(locale, '/cars'), label: dict.nav.fleet },
        { href: localizedPath(locale, '/services'), label: dict.nav.services },
        { href: localizedPath(locale, '/about'), label: dict.nav.about },
        { href: localizedPath(locale, '/blog'), label: dict.nav.blog },
        { href: localizedPath(locale, '/faq'), label: dict.nav.faq },
        { href: localizedPath(locale, '/contact'), label: dict.nav.contact },
      ],
    },
    {
      heading: dict.footer.browseCars,
      links: categories.map((cat) => ({
        href: `${localizedPath(locale, '/cars')}?category=${cat}`,
        label: dict.categoriesPlural[cat],
      })),
    },
  ];

  return (
    <footer className="on-dark mt-auto bg-ink-950 text-slate-300">
      {/* ---- Closing statement + primary CTA ---- */}
      <div className="container-page border-b border-white/10 py-20 sm:py-24">
        <Reveal variant="up">
          <h2 className="display-lg max-w-3xl text-balance text-white">
            {dict.footer.statement}
          </h2>
        </Reveal>
        <Reveal variant="up" delay={120}>
          <a
            href={buildWhatsAppLink(genericInquiryMessage(dict.wa))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp group mt-8 px-7 py-4 text-base"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {dict.common.bookOnWhatsApp}
            <ChevronRightIcon className="rtl-flip h-4 w-4 transition-transform duration-300 ease-cinematic group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>

      {/* ---- Practical layer ---- */}
      <div className="container-page grid grid-cols-1 gap-12 py-16 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand + NAP */}
        <div>
          <div className="flex items-center gap-2.5 font-display text-base font-bold uppercase tracking-[0.14em] text-white">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 ring-1 ring-inset ring-white/20"
              aria-hidden="true"
            >
              🚗
            </span>
            {siteConfig.brand}
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-slate-400">
            {siteConfig.tagline[locale] ?? siteConfig.tagline.en}
          </p>
          <address className="mt-6 space-y-3 text-sm not-italic">
            <p className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-white/35" />
              <span>
                {siteConfig.address.street}, {siteConfig.address.city}{' '}
                {siteConfig.address.postalCode}, {siteConfig.address.country}
              </span>
            </p>
            <p className="flex items-center gap-2.5">
              <PhoneIcon className="h-4 w-4 flex-shrink-0 text-white/35" />
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
                className="link-underline hover:text-white"
              >
                {siteConfig.phone}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <MailIcon className="h-4 w-4 flex-shrink-0 text-white/35" />
              <a href={`mailto:${siteConfig.email}`} className="link-underline hover:text-white">
                {siteConfig.email}
              </a>
            </p>
          </address>
        </div>

        {/* Link columns */}
        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-white/60">
              {column.heading}
            </h2>
            <ul className="mt-5 space-y-3 text-sm">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="link-underline hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Contact / legal */}
        <div>
          <h2 className="text-[0.65rem] font-semibold uppercase tracking-[0.24em] text-white/60">
            {dict.footer.getInTouch}
          </h2>
          <a
            href={buildWhatsAppLink(genericInquiryMessage(dict.wa))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-5 w-full"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {dict.header.whatsappCta}
          </a>
          <ul className="mt-7 space-y-3 text-sm">
            <li>
              <Link href={localizedPath(locale, '/terms')} className="link-underline hover:text-white">
                {dict.footer.terms}
              </Link>
            </li>
            <li>
              <Link href={localizedPath(locale, '/privacy')} className="link-underline hover:text-white">
                {dict.footer.privacy}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-7 text-xs text-slate-500 sm:flex-row">
          <p>{format(dict.footer.rights, { year, brand: siteConfig.brand })}</p>
          <p>{format(dict.footer.cityLine, { city: siteConfig.city, country: siteConfig.country })}</p>
        </div>
      </div>
    </footer>
  );
}
