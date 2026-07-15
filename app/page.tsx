import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { Hero } from '@/components/home/Hero';
import { FeaturedCars } from '@/components/home/FeaturedCars';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { Testimonials } from '@/components/home/Testimonials';
import { FaqSection } from '@/components/home/FaqSection';
import { FinalCta } from '@/components/home/FinalCta';
import { JsonLd } from '@/components/seo/JsonLd';
import { faqSchema, reviewsSchema } from '@/lib/jsonld';
import { faqs } from '@/data/faq';
import { reviews, hasReviews } from '@/data/reviews';

export const metadata: Metadata = buildMetadata({
  title: `Car Rental in ${siteConfig.city} — Book on WhatsApp | ${siteConfig.brand}`,
  description: `Rent a car in ${siteConfig.city} from ${siteConfig.brand}. Economy, SUV & luxury cars, full insurance, free delivery. Book in seconds on WhatsApp — no hidden fees.`,
  path: '/',
});

export default function HomePage() {
  return (
    <>
      {/* FAQ schema — matches the 6 questions shown in the homepage preview */}
      <JsonLd data={faqSchema(faqs.slice(0, 6))} />

      {/* Individual Review schema — only emitted when real reviews exist */}
      {hasReviews && <JsonLd data={reviewsSchema(reviews)} />}

      <Hero />
      <FeaturedCars />
      <WhyChooseUs />
      <Testimonials />
      <FaqSection />
      <FinalCta />
    </>
  );
}
