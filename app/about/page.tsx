import type { Metadata } from 'next';
import Image from 'next/image';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { averageRating, reviewCount, hasReviews } from '@/data/reviews';
import { getAllCars } from '@/data/cars';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { TrustBadges } from '@/components/ui/TrustBadges';
import { FinalCta } from '@/components/home/FinalCta';

export const metadata: Metadata = buildMetadata({
  title: `About Us — Trusted Car Rental in ${siteConfig.city} | ${siteConfig.brand}`,
  description: `Learn about ${siteConfig.brand}, a trusted local car rental agency in ${siteConfig.city}. Our story, our values, and why thousands of drivers choose us.`,
  path: '/about',
});

export default function AboutPage() {
  const stats = [
    { value: `${getAllCars().length}+`, label: 'Cars in our fleet' },
    hasReviews
      ? { value: averageRating.toFixed(1), label: 'Average rating' }
      : { value: '24/7', label: 'Customer support' },
    hasReviews
      ? { value: `${reviewCount}+`, label: 'Happy customers' }
      : { value: '100%', label: 'Insured rentals' },
    { value: '0', label: 'Hidden fees' },
  ];

  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'About' }]} />

      <section className="container-page pb-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Your trusted car rental partner in {siteConfig.city}
            </h1>
            <div className="mt-5 space-y-4 leading-relaxed text-slate-600">
              <p>
                {siteConfig.brand} was founded with one simple goal: to make
                renting a car in {siteConfig.city} genuinely easy. No confusing
                paperwork, no hidden fees, no waiting in line — just a quick
                WhatsApp message and the keys to a car you can trust.
              </p>
              <p>
                What started as a small family fleet has grown into one of the
                city&apos;s most-loved rental services, trusted by locals,
                business travellers, and tourists alike. Every car is cleaned,
                serviced, and fully insured before it reaches you.
              </p>
              <p>
                We believe great service is personal. When you message us, you
                talk to real people who know {siteConfig.city} and genuinely
                want your trip to go smoothly — whether you&apos;re here for a
                weekend or a month.
              </p>
            </div>
          </div>

          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-slate-100">
            <Image
              src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
              alt={`The ${siteConfig.brand} team and fleet in ${siteConfig.city}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm"
            >
              <p className="text-3xl font-extrabold text-primary-600">{s.value}</p>
              <p className="mt-1 text-sm text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Values / trust */}
        <div className="mt-14">
          <h2 className="heading-2 text-center">What you can count on</h2>
          <div className="mt-8">
            <TrustBadges />
          </div>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
