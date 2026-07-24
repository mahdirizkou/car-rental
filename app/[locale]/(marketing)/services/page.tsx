import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, pickList, format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { services } from '@/data/services';
import { WhatsAppButton } from '@/components/booking/WhatsAppButton';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CheckIcon } from '@/components/ui/icons';
import { FinalCta } from '@/components/home/FinalCta';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.servicesTitle, vars),
    description: format(meta.servicesDesc, vars),
    locale,
    path: '/services',
  });
}

export default function ServicesPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const t = dict.services;

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.services },
        ]}
      />

      <section className="container-page pb-8">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{t.title}</h1>
          <p className="mt-3 text-slate-500">{format(t.subtitle, { city: siteConfig.city })}</p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.map((service) => {
            const title = pick(service.title, locale);
            return (
              <article key={service.id} id={service.slug} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="text-4xl" aria-hidden="true">{service.icon}</div>
                <h2 className="mt-4 text-xl font-bold text-slate-900">{title}</h2>
                <p className="mt-2 text-slate-600">{pick(service.description, locale)}</p>
                <ul className="mt-4 space-y-2">
                  {pickList(service.features, locale).map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                      <CheckIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-whatsapp-light" />
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-6 pt-2">
                  <WhatsAppButton
                    message={format(dict.wa.serviceInquiry, { service: title })}
                    label={t.enquire}
                    trackingName={title}
                    trackingLocation="services-page"
                    className="btn-whatsapp"
                  />
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <FinalCta locale={locale} />
    </>
  );
}
