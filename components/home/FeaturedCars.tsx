import { getFeaturedCars } from '@/lib/cars';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { FleetShowcase } from '@/components/home/FleetShowcase';
import { Reveal } from '@/components/motion/Reveal';

/**
 * Homepage fleet section. Still pulls the cars flagged `featured` from the
 * database — only the presentation changed: instead of a grid of identical
 * cards it hands the data to <FleetShowcase>, a configurator-style stage.
 */
export async function FeaturedCars({ locale }: { locale: Locale }) {
  const cars = await getFeaturedCars();
  if (cars.length === 0) return null;

  const dict = getDictionary(locale);
  const t = dict.showcase;

  return (
    <section className="on-dark relative overflow-hidden bg-ink-950 py-20 text-white sm:py-28">
      {/* A single soft light source keeps the dark section from going flat. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 cine-bloom" />

      <div className="container-wide relative">
        <Reveal variant="up">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow-light">
                <span className="h-px w-8 bg-white/40" aria-hidden="true" />
                {t.eyebrow}
              </p>
              <h2 className="display-lg mt-5 text-balance text-white">{t.heading}</h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-white/65">{t.subtitle}</p>
          </div>
        </Reveal>

        <Reveal variant="up" delay={140} className="mt-12">
          <FleetShowcase cars={cars} locale={locale} />
        </Reveal>
      </div>
    </section>
  );
}
