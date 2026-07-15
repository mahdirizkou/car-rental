import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { services } from '@/data/services';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CheckIcon } from '@/components/ui/icons';
import { FinalCta } from '@/components/home/FinalCta';

export const metadata: Metadata = buildMetadata({
  title: `Services — Airport Pickup, Chauffeur & Delivery | ${siteConfig.brand}`,
  description: `Car rental services in ${siteConfig.city}: free airport pickup, long-term rental discounts, professional chauffeurs, and hotel delivery. Book on WhatsApp.`,
  path: '/services',
});

export default function ServicesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Services' }]} />

      <section className="container-page pb-8">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Our services
          </h1>
          <p className="mt-3 text-slate-500">
            More than just car rental — we make your whole trip in{' '}
            {siteConfig.city} effortless.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.map((service) => (
            <article
              key={service.id}
              id={service.slug}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="text-4xl" aria-hidden="true">
                {service.icon}
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900">
                {service.title}
              </h2>
              <p className="mt-2 text-slate-600">{service.description}</p>
              <ul className="mt-4 space-y-2">
                {service.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-whatsapp-light" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-6 pt-2">
                <WhatsAppButton
                  message={`Hello! I'd like to know more about your ${service.title} service.`}
                  label="Enquire on WhatsApp"
                  trackingName={service.title}
                  trackingLocation="services-page"
                  className="btn-whatsapp"
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <FinalCta />
    </>
  );
}
