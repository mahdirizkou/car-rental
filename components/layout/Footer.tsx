import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { getCategories } from '@/lib/cars';
import { getDefaultAgencyId } from '@/lib/tenant';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { genericInquiryMessage, buildWhatsAppLink } from '@/lib/whatsapp';
import { PhoneIcon, MailIcon, MapPinIcon, WhatsAppIcon } from '@/components/ui/icons';

/**
 * Site footer with NAP (name, address, phone — consistent for local SEO),
 * quick links, category links (internal linking for SEO), and legal links.
 */
export async function Footer({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const year = new Date().getFullYear();
  // Phase 1: default agency. Phase 6 resolves the agency from the public URL slug.
  const categories = await getCategories(await getDefaultAgencyId());

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand + NAP */}
        <div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">🚗</span>
            {siteConfig.brand}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {siteConfig.tagline[locale] ?? siteConfig.tagline.en}
          </p>
          <address className="mt-5 space-y-2 text-sm not-italic">
            <p className="flex items-start gap-2">
              <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-400" />
              <span>
                {siteConfig.address.street}, {siteConfig.address.city} {siteConfig.address.postalCode}, {siteConfig.address.country}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <PhoneIcon className="h-4 w-4 flex-shrink-0 text-primary-400" />
              <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="hover:text-white">
                {siteConfig.phone}
              </a>
            </p>
            <p className="flex items-center gap-2">
              <MailIcon className="h-4 w-4 flex-shrink-0 text-primary-400" />
              <a href={`mailto:${siteConfig.email}`} className="hover:text-white">
                {siteConfig.email}
              </a>
            </p>
          </address>
        </div>

        {/* Company links */}
        <nav aria-label={dict.footer.company}>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.footer.company}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href={localizedPath(locale, '/cars')} className="hover:text-white">{dict.nav.fleet}</Link></li>
            <li><Link href={localizedPath(locale, '/services')} className="hover:text-white">{dict.nav.services}</Link></li>
            <li><Link href={localizedPath(locale, '/about')} className="hover:text-white">{dict.nav.about}</Link></li>
            <li><Link href={localizedPath(locale, '/blog')} className="hover:text-white">{dict.nav.blog}</Link></li>
            <li><Link href={localizedPath(locale, '/faq')} className="hover:text-white">{dict.nav.faq}</Link></li>
            <li><Link href={localizedPath(locale, '/contact')} className="hover:text-white">{dict.nav.contact}</Link></li>
          </ul>
        </nav>

        {/* Category links (internal linking for SEO) */}
        <nav aria-label={dict.footer.browseCars}>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.footer.browseCars}</h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((cat) => (
              <li key={cat}>
                <Link href={`${localizedPath(locale, '/cars')}?category=${cat}`} className="hover:text-white">
                  {dict.categoriesPlural[cat]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact / legal */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">{dict.footer.getInTouch}</h2>
          <a
            href={buildWhatsAppLink(genericInquiryMessage(dict.wa))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-4 w-full"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {dict.header.whatsappCta}
          </a>
          <ul className="mt-6 space-y-2.5 text-sm">
            <li><Link href={localizedPath(locale, '/terms')} className="hover:text-white">{dict.footer.terms}</Link></li>
            <li><Link href={localizedPath(locale, '/privacy')} className="hover:text-white">{dict.footer.privacy}</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-slate-500 sm:flex-row">
          <p>{format(dict.footer.rights, { year, brand: siteConfig.brand })}</p>
          <p>{format(dict.footer.cityLine, { city: siteConfig.city, country: siteConfig.country })}</p>
        </div>
      </div>
    </footer>
  );
}
