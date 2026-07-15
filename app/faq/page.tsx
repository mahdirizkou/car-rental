import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { faqs } from '@/data/faq';
import { Accordion } from '@/components/ui/Accordion';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema } from '@/lib/jsonld';
import { FinalCta } from '@/components/home/FinalCta';

export const metadata: Metadata = buildMetadata({
  title: `FAQ — Car Rental Questions Answered | ${siteConfig.brand}`,
  description: `Answers to common car rental questions: documents, insurance, deposit, age limits, delivery and cancellation. Renting a car in ${siteConfig.city} made clear.`,
  path: '/faq',
});

export default function FaqPage() {
  return (
    <>
      {/* FAQPage structured data for rich results */}
      <JsonLd data={faqSchema(faqs)} />

      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'FAQ' }]} />

      <section className="container-page pb-8">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Frequently asked questions
          </h1>
          <p className="mt-3 text-slate-500">
            Can&apos;t find what you&apos;re looking for? Message us on WhatsApp —
            we&apos;re happy to help.
          </p>
        </header>

        <div className="mx-auto mt-10 max-w-3xl">
          <Accordion items={faqs} />
        </div>
      </section>

      <FinalCta />
    </>
  );
}
