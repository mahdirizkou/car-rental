import { siteConfig } from '@/data/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format } from '@/i18n';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { PhoneIcon } from '@/components/ui/icons';

/**
 * Final call-to-action band near the bottom of pages, driving the WhatsApp
 * conversion one more time.
 */
export function FinalCta({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const t = dict.finalCta;

  return (
    <section className="section">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-primary-700 px-6 py-14 text-center sm:px-12">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">{t.heading}</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-100">
            {format(t.subtitle, { city: siteConfig.city })}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <WhatsAppButton
              message={genericInquiryMessage(dict.wa)}
              label={dict.common.bookOnWhatsApp}
              trackingName="final-cta"
              trackingLocation="home-final-cta"
              className="btn-whatsapp !px-6 !py-3 text-base"
            />
            <a
              href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}
              className="btn inline-flex items-center gap-2 bg-white px-6 py-3 text-base text-primary-700 hover:bg-primary-50"
            >
              <PhoneIcon className="h-5 w-5" />
              {siteConfig.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
