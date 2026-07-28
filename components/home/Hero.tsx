import { Fragment } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { getAllCars } from '@/lib/cars';
import { formatPrice } from '@/lib/pricing';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { QuickBook } from '@/components/home/QuickBook';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { ParallaxStage } from '@/components/motion/ParallaxStage';
import { Magnetic } from '@/components/motion/Magnetic';
import { Reveal } from '@/components/motion/Reveal';
import { ChevronRightIcon } from '@/components/ui/icons';

/**
 * ACT 1 — ARRIVAL.
 *
 * Full-viewport cinematic hero: a slow push-in on the car, a layered scrim +
 * light bloom for depth, pointer/scroll parallax, and a headline that rises
 * word by word. The single H1 (important for SEO) and the quick-book widget
 * are unchanged in substance — only the staging is new.
 *
 * The background image is priority-loaded as the LCP element, and everything
 * that moves animates transform/opacity only, so there is no layout shift.
 */
export async function Hero({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.hero;
  const vars = { city: siteConfig.city };

  // Live fleet metadata — small, factual, and it makes the hero feel real.
  const cars = await getAllCars(true);
  const fromPrice = cars.length ? Math.min(...cars.map((car) => car.pricePerDay)) : 0;

  const title = format(t.title, vars);
  const words = title.split(' ');

  const stats = [
    ...(cars.length
      ? [{ label: t.statFleetLabel, value: format(t.statFleetValue, { count: cars.length }) }]
      : []),
    ...(fromPrice
      ? [
          {
            label: t.statFromLabel,
            value: `${formatPrice(fromPrice, siteConfig.currency)}${dict.common.perDayShort}`,
          },
        ]
      : []),
    { label: t.statDeliveryLabel, value: t.statDeliveryValue },
  ];

  return (
    <section className="on-dark relative isolate -mt-[var(--header-height)] flex min-h-[92svh] flex-col justify-end overflow-hidden bg-ink-950 text-white">
      {/* Sentinel: while this is on screen the header stays transparent. */}
      <span id="hero-sentinel" aria-hidden="true" className="absolute top-0 h-[55vh] w-px" />

      {/* --- Layers 1–3: image, cinematic scrim, atmospheric light --------- */}
      <ParallaxStage className="absolute inset-0 -z-10">
        <div className="parallax-back absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=85"
            alt={format(t.badge, vars)}
            fill
            priority
            sizes="100vw"
            className="animate-slow-zoom object-cover"
          />
        </div>
        <div className="absolute inset-0 cine-scrim" />
        <div className="absolute inset-0 cine-bloom" />
      </ParallaxStage>

      {/* --- Layer 4: typography + CTA ------------------------------------- */}
      <div className="container-page relative pb-10 pt-[calc(var(--header-height)+5rem)] sm:pb-14">
        <div className="parallax-front max-w-4xl">
          <Reveal variant="fade" duration={1100}>
            <p className="eyebrow-light">
              <span className="h-px w-8 bg-white/40" aria-hidden="true" />
              {format(t.badge, vars)}
            </p>
          </Reveal>

          {/* The single H1 for the homepage */}
          <h1 className="display-xl mt-6 max-w-4xl text-balance text-white [font-size:clamp(2rem,4.4vw,3.75rem)]">
            {words.map((word, i) => (
              // The space lives outside the inline-block, or it collapses.
              <Fragment key={`${word}-${i}`}>
                <span
                  className="hero-word"
                  style={{ '--word-delay': `${180 + i * 55}ms` } as React.CSSProperties}
                >
                  {word}
                </span>
                {i < words.length - 1 ? ' ' : ''}
              </Fragment>
            ))}
          </h1>

          <Reveal variant="up" delay={480} duration={1000}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
              {t.subtitle}
            </p>
          </Reveal>

          <Reveal variant="up" delay={620} duration={900}>
            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
              <Magnetic>
                <WhatsAppButton
                  message={genericInquiryMessage(dict.wa)}
                  label={dict.common.bookOnWhatsApp}
                  trackingName="hero-cta"
                  trackingLocation="hero"
                  className="btn-whatsapp w-full px-7 py-4 text-base sm:w-auto"
                />
              </Magnetic>
              <Link
                href={localizedPath(locale, '/cars')}
                className="btn-ghost-light group w-full px-7 py-4 text-base sm:w-auto"
              >
                {t.exploreFleet}
                <ChevronRightIcon className="rtl-flip h-4 w-4 transition-transform duration-300 ease-cinematic group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>

          {/* Small metadata strip — quiet proof, not decoration. */}
          <Reveal variant="up" delay={760} duration={900}>
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/10 pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-white/60">
                    {stat.label}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-semibold text-white">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>

        {/* Scroll indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-10 end-4 hidden flex-col items-center gap-3 sm:end-6 lg:flex"
        >
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-white/60">
            {t.scroll}
          </span>
          <span className="relative block h-14 w-px overflow-hidden bg-white/15">
            <span className="absolute inset-0 block animate-scroll-hint bg-white/80" />
          </span>
        </div>
      </div>

      {/* --- The booking widget, seated on the dark floor of the hero ------ */}
      <div className="relative border-t border-white/10 bg-ink-950/80 backdrop-blur-md">
        <div className="container-page py-8">
          <Reveal variant="up" delay={120} duration={900}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              <h2 className="font-display text-lg font-semibold tracking-tight text-white">
                {t.quickBookTitle}
              </h2>
              <p className="text-xs text-white/60">{t.quickBookNote}</p>
            </div>
            <QuickBook locale={locale} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
