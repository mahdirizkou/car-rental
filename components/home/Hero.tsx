import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { QuickBook } from '@/components/home/QuickBook';

/**
 * Homepage hero: a single H1 (important for SEO), value proposition, and the
 * quick-book widget. Background image is priority-loaded as the LCP element.
 */
export function Hero() {
  return (
    <section className="relative isolate overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1920&q=80"
          alt={`Car rental in ${siteConfig.city}`}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/65 to-slate-900/40" />
      </div>

      <div className="container-page py-16 sm:py-24 lg:py-28">
        <div className="max-w-2xl">
          <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white ring-1 ring-inset ring-white/20">
            Car rental in {siteConfig.city}
          </p>
          {/* The single H1 for the homepage */}
          <h1 className="mt-4 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
            Rent a car in {siteConfig.city} — book in seconds on WhatsApp
          </h1>
          <p className="mt-4 max-w-xl text-base text-slate-200 sm:text-lg">
            Affordable, fully-insured rentals with free airport &amp; hotel
            delivery. No hidden fees, no lengthy forms — just message us and
            drive.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-slate-100">
            <li>✅ Full insurance included</li>
            <li>✅ Free cancellation</li>
            <li>✅ 24/7 support</li>
          </ul>
        </div>

        {/* Quick-book widget */}
        <div className="mt-10">
          <QuickBook />
        </div>
      </div>
    </section>
  );
}
