import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { buildMetadata } from '@/lib/seo';
import { pick, format } from '@/i18n';
import { getDictionary } from '@/i18n/getDictionary';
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

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  return buildMetadata({
    title: format(meta.homeTitle, { city: siteConfig.city, brand: siteConfig.brand }),
    description: pick(siteConfig.tagline, locale),
    locale,
    path: '/demo',
  });
}

/** Featured cars come from the database; re-generate periodically. */
export const revalidate = 300;

export default function HomePage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;

  return (
    <>
      {/* FAQ schema — matches the 6 questions shown in the homepage preview */}
      <JsonLd data={faqSchema(faqs.slice(0, 6), locale)} />
      {hasReviews && <JsonLd data={reviewsSchema(reviews, locale)} />}

      <Hero locale={locale} />
      <FeaturedCars locale={locale} />
      <WhyChooseUs locale={locale} />
      <Testimonials locale={locale} />
      <FaqSection locale={locale} />
      <FinalCta locale={locale} />
    </>
  );
}
