import Image from 'next/image';
import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format } from '@/i18n';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { Magnetic } from '@/components/motion/Magnetic';
import { Reveal } from '@/components/motion/Reveal';
import { ParallaxStage } from '@/components/motion/ParallaxStage';
import { PhoneIcon } from '@/components/ui/icons';

/**
 * ACT 5 — ACTION.
 *
 * The closing frame: full-bleed imagery, one large statement, and the two ways
 * to actually reach the team. The WhatsApp CTA is unchanged in behaviour —
 * same pre-filled message, same tracking — just staged as the final beat.
 */
export function FinalCta({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.finalCta;

  return (
    <section className="on-dark relative isolate overflow-hidden bg-ink-950 text-white">
      <ParallaxStage className="absolute inset-0 -z-10">
        <div className="parallax-back absolute inset-0">
          <Image
            src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=75"
            alt=""
            aria-hidden="true"
            fill
            sizes="100vw"
            loading="lazy"
            className="object-cover opacity-45"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/60" />
      </ParallaxStage>

      <div className="container-page relative py-24 sm:py-32">
        <Reveal variant="up">
          <p className="eyebrow-light">
            <span className="h-px w-8 bg-white/40" aria-hidden="true" />
            {t.eyebrow}
          </p>
        </Reveal>

        <Reveal variant="mask" delay={100} duration={1100}>
          <h2 className="display-xl mt-6 max-w-4xl text-balance text-white">{t.statement}</h2>
        </Reveal>

        <Reveal variant="up" delay={220}>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">
            {format(t.subtitle, { city: siteConfig.city })}
          </p>
        </Reveal>

        <Reveal variant="up" delay={340}>
          <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <Magnetic>
              <WhatsAppButton
                message={genericInquiryMessage(dict.wa)}
                label={dict.common.bookOnWhatsApp}
                trackingName="final-cta"
                trackingLocation="home-final-cta"
                className="btn-whatsapp w-full px-7 py-4 text-base sm:w-auto"
              />
            </Magnetic>
            <a
              href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
              className="btn-ghost-light w-full px-7 py-4 text-base sm:w-auto"
            >
              <PhoneIcon className="h-5 w-5" />
              {siteConfig.phone}
            </a>
          </div>
          <p className="mt-5 text-xs text-white/60">{t.note}</p>
        </Reveal>
      </div>
    </section>
  );
}
