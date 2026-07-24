import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { genericInquiryMessage } from '@/lib/whatsapp';
import { ContactForm } from '@/components/contact/ContactForm';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { PhoneIcon, MailIcon, MapPinIcon, ClockIcon } from '@/components/ui/icons';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.contactTitle, vars),
    description: format(meta.contactDesc, vars),
    locale,
    path: '/contact',
  });
}

export default function ContactPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const t = dict.contact;

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.contact },
        ]}
      />

      <section className="container-page pb-16">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {format(t.title, { brand: siteConfig.brand })}
          </h1>
          <p className="mt-3 text-slate-500">{t.subtitle}</p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-2">
          {/* Left: contact details + map */}
          <div>
            <ul className="space-y-4">
              <ContactItem icon={MapPinIcon} label={t.address}>
                {siteConfig.address.street}, {siteConfig.address.city} {siteConfig.address.postalCode}, {siteConfig.address.country}
              </ContactItem>
              <ContactItem icon={PhoneIcon} label={t.phone}>
                <a href={`tel:${siteConfig.phone.replace(/\s/g, '')}`} className="hover:text-primary-600">{siteConfig.phone}</a>
              </ContactItem>
              <ContactItem icon={MailIcon} label={t.email}>
                <a href={`mailto:${siteConfig.email}`} className="hover:text-primary-600">{siteConfig.email}</a>
              </ContactItem>
              <ContactItem icon={ClockIcon} label={t.openingHours}>
                <ul className="space-y-0.5">
                  {siteConfig.openingHours.map((h) => (
                    <li key={h.day} className="flex justify-between gap-6">
                      <span>{dict.weekdays[h.day as keyof typeof dict.weekdays]}</span>
                      <span className="tabular-nums text-slate-500" dir="ltr">{h.open} – {h.close}</span>
                    </li>
                  ))}
                </ul>
              </ContactItem>
            </ul>

            <div className="mt-6">
              <WhatsAppButton
                message={genericInquiryMessage(dict.wa)}
                label={t.chat}
                trackingName="contact-cta"
                trackingLocation="contact-page"
                className="btn-whatsapp"
              />
            </div>

            {/* Embedded Google Map */}
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200">
              <iframe
                title={format(t.mapTitle, { brand: siteConfig.brand, city: siteConfig.city })}
                src={siteConfig.googleMapsEmbed}
                width="100%"
                height="320"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          {/* Right: contact form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">{t.sendMessage}</h2>
            <p className="mt-1 text-sm text-slate-500">{t.formIntro}</p>
            <div className="mt-5">
              <ContactForm locale={locale} />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ContactItem({
  icon: Icon,
  label,
  children,
}: {
  icon: (props: { className?: string }) => JSX.Element;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-50 text-primary-600">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <div className="mt-0.5 text-sm text-slate-700">{children}</div>
      </div>
    </li>
  );
}
