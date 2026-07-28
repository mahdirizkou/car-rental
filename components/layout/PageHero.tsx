import Image from 'next/image';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { Reveal } from '@/components/motion/Reveal';
import { ParallaxStage } from '@/components/motion/ParallaxStage';

/**
 * Shared cinematic page header for the inner pages (fleet, services, about,
 * contact, FAQ, blog). It gives every route the same arrival moment as the
 * homepage — dark stage, breadcrumbs, one confident H1 — so the site reads as
 * a single brand rather than a homepage plus a set of documents.
 *
 * The `#hero-sentinel` inside makes the site header start transparent here too.
 */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  subtitle,
  image,
  imageAlt = '',
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Optional background photo. Without one the stage stays a deep gradient. */
  image?: string;
  imageAlt?: string;
}) {
  return (
    <section className="on-dark relative isolate -mt-[var(--header-height)] overflow-hidden bg-ink-950 text-white">
      <span id="hero-sentinel" aria-hidden="true" className="absolute top-0 h-[40vh] w-px" />

      <ParallaxStage className="absolute inset-0 -z-10">
        {image && (
          <div className="parallax-back absolute inset-0">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-45"
            />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/70" />
        <div className="absolute inset-0 cine-bloom" />
      </ParallaxStage>

      <div className="container-page relative pb-14 pt-[calc(var(--header-height)+2rem)] sm:pb-16 sm:pt-[calc(var(--header-height)+3rem)]">
        <Breadcrumbs items={crumbs} tone="dark" className="mb-8 py-0" />

        {eyebrow && (
          <Reveal variant="fade">
            <p className="eyebrow-light">
              <span className="h-px w-8 bg-white/40" aria-hidden="true" />
              {eyebrow}
            </p>
          </Reveal>
        )}

        <Reveal variant="up" delay={80}>
          <h1 className="display-lg mt-5 max-w-3xl text-balance text-white">{title}</h1>
        </Reveal>

        {subtitle && (
          <Reveal variant="up" delay={180}>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/60">{subtitle}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
