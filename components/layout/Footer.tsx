import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { getCategories } from '@/data/cars';
import { genericInquiryMessage, buildWhatsAppLink } from '@/lib/whatsapp';
import { PhoneIcon, MailIcon, MapPinIcon, WhatsAppIcon } from '@/components/ui/icons';

const categoryLabels: Record<string, string> = {
  economy: 'Economy Cars',
  suv: 'SUVs',
  luxury: 'Luxury Cars',
  van: 'Vans & 7-Seaters',
};

/**
 * Site footer with NAP (name, address, phone — consistent for local SEO),
 * quick links, category links (internal linking for SEO), and legal links.
 */
export function Footer() {
  const year = new Date().getFullYear();
  const categories = getCategories();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="container-page grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand + NAP */}
        <div>
          <div className="flex items-center gap-2 text-lg font-extrabold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">
              🚗
            </span>
            {siteConfig.brand}
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            {siteConfig.tagline}
          </p>
          <address className="mt-5 space-y-2 text-sm not-italic">
            <p className="flex items-start gap-2">
              <MapPinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-400" />
              <span>
                {siteConfig.address.street}, {siteConfig.address.city}{' '}
                {siteConfig.address.postalCode}, {siteConfig.address.country}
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
        <nav aria-label="Footer navigation">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Company
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/cars" className="hover:text-white">Our Fleet</Link></li>
            <li><Link href="/services" className="hover:text-white">Services</Link></li>
            <li><Link href="/about" className="hover:text-white">About Us</Link></li>
            <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
            <li><Link href="/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </nav>

        {/* Category links (internal linking for SEO) */}
        <nav aria-label="Car categories">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Browse Cars
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
            {categories.map((cat) => (
              <li key={cat}>
                <Link
                  href={`/cars?category=${cat}`}
                  className="hover:text-white"
                >
                  {categoryLabels[cat] ?? cat}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Contact / legal */}
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
            Get in touch
          </h2>
          <a
            href={buildWhatsAppLink(genericInquiryMessage())}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-whatsapp mt-4 w-full"
          >
            <WhatsAppIcon className="h-5 w-5" />
            WhatsApp us
          </a>
          <ul className="mt-6 space-y-2.5 text-sm">
            <li><Link href="/terms" className="hover:text-white">Terms &amp; Conditions</Link></li>
            <li><Link href="/privacy" className="hover:text-white">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {year} {siteConfig.brand}. All rights reserved.
          </p>
          <p>
            Car rental in {siteConfig.city}, {siteConfig.country}.
          </p>
        </div>
      </div>
    </footer>
  );
}
