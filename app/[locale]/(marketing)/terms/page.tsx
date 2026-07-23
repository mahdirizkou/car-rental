import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  return buildMetadata({
    title: format(meta.termsTitle, { brand: siteConfig.brand }),
    description: `The terms and conditions for renting a vehicle from ${siteConfig.brand} in ${siteConfig.city}.`,
    locale,
    path: '/terms',
    noindex: true,
  });
}

const c = siteConfig.rentalConditions;
const deposit = c.deposit.toLocaleString('en-US');

/** Localized Terms content. Have a local lawyer review before going live. */
const content: Record<Locale, { heading: string; sections: { title: string; body: string }[] }> = {
  en: {
    heading: 'Terms & Conditions',
    sections: [
      { title: '1. Rental agreement', body: `By booking a vehicle with ${siteConfig.brand}, you agree to these terms. A rental is confirmed once details are agreed via WhatsApp or in writing. The person named on the booking is the responsible renter.` },
      { title: '2. Driver requirements', body: `Drivers must be at least ${c.minAge} years old and hold a valid driving licence for a minimum of ${c.minLicenseYears} year(s). A valid ID or passport is required at pickup.` },
      { title: '3. Security deposit', body: `A refundable security deposit of ${deposit} ${siteConfig.currency} is required at pickup and released after the vehicle is returned undamaged, on time, and with a full tank of fuel.` },
      { title: '4. Insurance', body: 'All rentals include insurance with collision damage waiver and theft protection. The renter remains liable for damage caused by negligence, traffic violations, or breach of these terms.' },
      { title: '5. Use of the vehicle', body: 'The vehicle must be used lawfully and only on public roads. It may not be sub-rented, used for racing or towing, or taken across borders without prior written consent.' },
      { title: '6. Fuel & mileage', body: 'Full-to-full fuel policy applies. All rentals include unlimited mileage.' },
      { title: '7. Cancellations', body: 'We offer free cancellation. Please notify us as early as possible via WhatsApp so we can free up the vehicle for other customers.' },
      { title: '8. Liability', body: 'We are not liable for personal belongings left in the vehicle or for indirect losses. Our total liability is limited to the value of the rental.' },
      { title: '9. Contact', body: `Questions about these terms? Contact us at ${siteConfig.email} or ${siteConfig.phone}.` },
    ],
  },
  fr: {
    heading: 'Conditions générales',
    sections: [
      { title: '1. Contrat de location', body: `En réservant un véhicule chez ${siteConfig.brand}, vous acceptez ces conditions. Une location est confirmée une fois les détails convenus via WhatsApp ou par écrit. La personne indiquée sur la réservation est le locataire responsable.` },
      { title: '2. Conditions du conducteur', body: `Les conducteurs doivent avoir au moins ${c.minAge} ans et détenir un permis de conduire valide depuis au moins ${c.minLicenseYears} an(s). Une pièce d’identité ou un passeport valide est requis à la prise en charge.` },
      { title: '3. Caution', body: `Une caution remboursable de ${deposit} ${siteConfig.currency} est demandée à la prise en charge et libérée après le retour du véhicule intact, à l’heure et avec le plein de carburant.` },
      { title: '4. Assurance', body: 'Toutes les locations incluent une assurance avec rachat de franchise collision et protection contre le vol. Le locataire reste responsable des dommages causés par négligence, infractions au code de la route ou non-respect de ces conditions.' },
      { title: '5. Utilisation du véhicule', body: 'Le véhicule doit être utilisé légalement et uniquement sur la voie publique. Il ne peut être sous-loué, utilisé pour des courses ou du remorquage, ni franchir les frontières sans accord écrit préalable.' },
      { title: '6. Carburant et kilométrage', body: 'La politique « plein à plein » s’applique. Toutes les locations incluent un kilométrage illimité.' },
      { title: '7. Annulations', body: 'Nous proposons l’annulation gratuite. Merci de nous prévenir le plus tôt possible via WhatsApp afin de libérer le véhicule pour d’autres clients.' },
      { title: '8. Responsabilité', body: 'Nous ne sommes pas responsables des effets personnels laissés dans le véhicule ni des pertes indirectes. Notre responsabilité totale est limitée à la valeur de la location.' },
      { title: '9. Contact', body: `Des questions sur ces conditions ? Contactez-nous au ${siteConfig.email} ou ${siteConfig.phone}.` },
    ],
  },
  ar: {
    heading: 'الشروط والأحكام',
    sections: [
      { title: '1. عقد التأجير', body: `بحجزك سيارة لدى ${siteConfig.brand}، فإنك توافق على هذه الشروط. يُؤكَّد التأجير بعد الاتفاق على التفاصيل عبر واتساب أو كتابيًا. الشخص المذكور في الحجز هو المستأجر المسؤول.` },
      { title: '2. شروط السائق', body: `يجب ألا يقل عمر السائق عن ${c.minAge} عامًا وأن يحمل رخصة قيادة سارية منذ ${c.minLicenseYears} سنة على الأقل. يُطلب إثبات هوية أو جواز سفر ساري عند الاستلام.` },
      { title: '3. مبلغ التأمين', body: `يُطلب مبلغ تأمين قابل للاسترداد قدره ${deposit} ${siteConfig.currency} عند الاستلام، ويُفرَج عنه بعد إعادة السيارة سليمة وفي الموعد وبخزّان وقود ممتلئ.` },
      { title: '4. التأمين', body: 'تشمل جميع التأجيرات تأمينًا مع إعفاء من أضرار الاصطدام وحماية من السرقة. يظل المستأجر مسؤولًا عن الأضرار الناتجة عن الإهمال أو مخالفات المرور أو الإخلال بهذه الشروط.' },
      { title: '5. استخدام السيارة', body: 'يجب استخدام السيارة بشكل قانوني وعلى الطرق العامة فقط. لا يجوز تأجيرها من الباطن أو استخدامها للسباق أو القطر أو عبور الحدود دون موافقة كتابية مسبقة.' },
      { title: '6. الوقود والمسافة', body: 'تُطبَّق سياسة «ممتلئ إلى ممتلئ». وتشمل جميع التأجيرات مسافة غير محدودة.' },
      { title: '7. الإلغاء', body: 'نوفّر إلغاءً مجانيًا. يُرجى إعلامنا في أقرب وقت ممكن عبر واتساب حتى نتمكّن من إتاحة السيارة لعملاء آخرين.' },
      { title: '8. المسؤولية', body: 'لسنا مسؤولين عن الممتلكات الشخصية المتروكة في السيارة أو عن الخسائر غير المباشرة. تقتصر مسؤوليتنا الإجمالية على قيمة التأجير.' },
      { title: '9. التواصل', body: `أسئلة حول هذه الشروط؟ تواصل معنا عبر ${siteConfig.email} أو ${siteConfig.phone}.` },
    ],
  },
};

export default function TermsPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const data = content[locale];

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.terms },
        ]}
      />
      <article className="container-page max-w-3xl pb-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">{data.heading}</h1>
        <p className="mt-2 text-sm text-slate-400">{format(dict.legal.lastUpdated, { year: new Date().getFullYear() })}</p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-600">
          {data.sections.map((s) => (
            <section key={s.title}>
              <h2 className="text-lg font-bold text-slate-900">{s.title}</h2>
              <p className="mt-2">{s.body}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
