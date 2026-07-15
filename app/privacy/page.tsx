import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = buildMetadata({
  title: `Privacy Policy | ${siteConfig.brand}`,
  description: `How ${siteConfig.brand} collects, uses and protects your personal data when you rent a car or contact us.`,
  path: '/privacy',
});

/**
 * NOTE FOR THE OWNER: This is a general template. Adapt it to your local data
 * protection laws (e.g. GDPR, Morocco Law 09-08) and have it reviewed.
 */
export default function PrivacyPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Privacy Policy' }]} />
      <article className="container-page max-w-3xl pb-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Privacy Policy
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-600">
          <Section title="1. Who we are">
            {siteConfig.brand} operates this website and provides car rental
            services in {siteConfig.city}, {siteConfig.country}. You can reach us
            at {siteConfig.email}.
          </Section>

          <Section title="2. Information we collect">
            When you make a booking or contact us, we may collect your name,
            contact details, rental dates and preferences. Because bookings are
            handled via WhatsApp, your message is also processed by WhatsApp under
            its own privacy policy.
          </Section>

          <Section title="3. How we use your information">
            We use your information solely to process and manage your booking,
            respond to enquiries, and provide customer support. We do not sell
            your personal data to third parties.
          </Section>

          <Section title="4. Analytics &amp; cookies">
            We may use privacy-respecting analytics (such as Google Analytics) to
            understand how visitors use our site and improve it. You can control
            cookies through your browser settings.
          </Section>

          <Section title="5. Data retention">
            We keep booking information only as long as necessary to provide our
            services and comply with legal obligations, after which it is securely
            deleted.
          </Section>

          <Section title="6. Your rights">
            You may request access to, correction of, or deletion of your personal
            data at any time by contacting us at {siteConfig.email}.
          </Section>

          <Section title="7. Contact">
            For any privacy questions, contact us at {siteConfig.email} or{' '}
            {siteConfig.phone}.
          </Section>
        </div>
      </article>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="mt-2">{children}</p>
    </section>
  );
}
