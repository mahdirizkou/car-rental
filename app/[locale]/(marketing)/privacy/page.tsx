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
    title: format(meta.privacyTitle, { brand: siteConfig.brand }),
    description: `How ${siteConfig.brand} collects, uses and protects your personal data when you rent a car or contact us.`,
    locale,
    path: '/privacy',
    noindex: true,
  });
}

/** Localized Privacy content. Adapt to your local data protection laws. */
const content: Record<Locale, { heading: string; sections: { title: string; body: string }[] }> = {
  en: {
    heading: 'Privacy Policy',
    sections: [
      { title: '1. Who we are', body: `${siteConfig.brand} operates this website and provides car rental services in ${siteConfig.city}, ${siteConfig.country}. You can reach us at ${siteConfig.email}.` },
      { title: '2. Information we collect', body: 'When you make a booking or contact us, we may collect your name, contact details, rental dates and preferences. Because bookings are handled via WhatsApp, your message is also processed by WhatsApp under its own privacy policy.' },
      { title: '3. How we use your information', body: 'We use your information solely to process and manage your booking, respond to enquiries, and provide customer support. We do not sell your personal data to third parties.' },
      { title: '4. Analytics & cookies', body: 'We may use privacy-respecting analytics to understand how visitors use our site and improve it. You can control cookies through your browser settings.' },
      { title: '5. Data retention', body: 'We keep booking information only as long as necessary to provide our services and comply with legal obligations, after which it is securely deleted.' },
      { title: '6. Your rights', body: `You may request access to, correction of, or deletion of your personal data at any time by contacting us at ${siteConfig.email}.` },
      { title: '7. Contact', body: `For any privacy questions, contact us at ${siteConfig.email} or ${siteConfig.phone}.` },
    ],
  },
  fr: {
    heading: 'Politique de confidentialité',
    sections: [
      { title: '1. Qui sommes-nous', body: `${siteConfig.brand} exploite ce site et fournit des services de location de voitures à ${siteConfig.city}, ${siteConfig.country}. Vous pouvez nous joindre à ${siteConfig.email}.` },
      { title: '2. Informations collectées', body: 'Lorsque vous effectuez une réservation ou nous contactez, nous pouvons collecter votre nom, vos coordonnées, vos dates de location et vos préférences. Les réservations étant gérées via WhatsApp, votre message est également traité par WhatsApp selon sa propre politique de confidentialité.' },
      { title: '3. Utilisation de vos informations', body: 'Nous utilisons vos informations uniquement pour traiter et gérer votre réservation, répondre à vos demandes et assurer le support client. Nous ne vendons pas vos données personnelles à des tiers.' },
      { title: '4. Analytique et cookies', body: 'Nous pouvons utiliser des outils d’analyse respectueux de la vie privée pour comprendre l’utilisation du site et l’améliorer. Vous pouvez contrôler les cookies via les paramètres de votre navigateur.' },
      { title: '5. Conservation des données', body: 'Nous conservons les informations de réservation uniquement le temps nécessaire pour fournir nos services et respecter nos obligations légales, après quoi elles sont supprimées de manière sécurisée.' },
      { title: '6. Vos droits', body: `Vous pouvez demander l’accès, la rectification ou la suppression de vos données personnelles à tout moment en nous contactant à ${siteConfig.email}.` },
      { title: '7. Contact', body: `Pour toute question relative à la confidentialité, contactez-nous à ${siteConfig.email} ou ${siteConfig.phone}.` },
    ],
  },
  ar: {
    heading: 'سياسة الخصوصية',
    sections: [
      { title: '1. من نحن', body: `تدير ${siteConfig.brand} هذا الموقع وتقدّم خدمات تأجير السيارات في ${siteConfig.city}، ${siteConfig.country}. يمكنك التواصل معنا عبر ${siteConfig.email}.` },
      { title: '2. المعلومات التي نجمعها', body: 'عند إجراء حجز أو التواصل معنا، قد نجمع اسمك وبيانات الاتصال وتواريخ التأجير وتفضيلاتك. ولأن الحجوزات تُدار عبر واتساب، تُعالَج رسالتك أيضًا من قِبل واتساب وفق سياسة الخصوصية الخاصة به.' },
      { title: '3. كيفية استخدام معلوماتك', body: 'نستخدم معلوماتك فقط لمعالجة حجزك وإدارته والرد على الاستفسارات وتقديم دعم العملاء. ولا نبيع بياناتك الشخصية لأطراف ثالثة.' },
      { title: '4. التحليلات وملفات تعريف الارتباط', body: 'قد نستخدم أدوات تحليلات تحترم الخصوصية لفهم كيفية استخدام الزوّار للموقع وتحسينه. يمكنك التحكّم في ملفات تعريف الارتباط من إعدادات متصفّحك.' },
      { title: '5. الاحتفاظ بالبيانات', body: 'نحتفظ بمعلومات الحجز فقط للمدة اللازمة لتقديم خدماتنا والامتثال للالتزامات القانونية، ثم تُحذف بشكل آمن.' },
      { title: '6. حقوقك', body: `يمكنك طلب الاطّلاع على بياناتك الشخصية أو تصحيحها أو حذفها في أي وقت بالتواصل معنا عبر ${siteConfig.email}.` },
      { title: '7. التواصل', body: `لأي أسئلة تتعلق بالخصوصية، تواصل معنا عبر ${siteConfig.email} أو ${siteConfig.phone}.` },
    ],
  },
};

export default function PrivacyPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const data = content[locale];

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.privacy },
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
