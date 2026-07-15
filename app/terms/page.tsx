import type { Metadata } from 'next';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = buildMetadata({
  title: `Terms & Conditions | ${siteConfig.brand}`,
  description: `The terms and conditions for renting a vehicle from ${siteConfig.brand} in ${siteConfig.city}. Please read before booking.`,
  path: '/terms',
});

const c = siteConfig.rentalConditions;

/**
 * NOTE FOR THE OWNER: This is a general template. Have a local lawyer review
 * and adapt these terms to your jurisdiction before going live.
 */
export default function TermsPage() {
  return (
    <>
      <Breadcrumbs
        items={[{ name: 'Home', href: '/' }, { name: 'Terms & Conditions' }]}
      />
      <article className="container-page max-w-3xl pb-16">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-400">
          Last updated: {new Date().getFullYear()}
        </p>

        <div className="mt-8 space-y-8 leading-relaxed text-slate-600">
          <Section title="1. Rental agreement">
            By booking a vehicle with {siteConfig.brand} (&quot;we&quot;,
            &quot;us&quot;), you agree to these terms. A rental is confirmed once
            details are agreed via WhatsApp or in writing. The person named on
            the booking is the responsible renter.
          </Section>

          <Section title="2. Driver requirements">
            Drivers must be at least {c.minAge} years old and hold a valid
            driving licence for a minimum of {c.minLicenseYears} year
            {c.minLicenseYears > 1 ? 's' : ''}. A valid ID or passport is
            required at pickup. Additional drivers must be declared and meet the
            same requirements.
          </Section>

          <Section title="3. Security deposit">
            A refundable security deposit of{' '}
            {c.deposit.toLocaleString('en-US')} {siteConfig.currency} is required
            at pickup and released after the vehicle is returned undamaged, on
            time, and with a full tank of fuel.
          </Section>

          <Section title="4. Insurance">
            All rentals include insurance with collision damage waiver and theft
            protection. The renter remains liable for damage caused by negligence,
            traffic violations, driving under the influence, or breach of these
            terms.
          </Section>

          <Section title="5. Use of the vehicle">
            The vehicle must be used lawfully and only on public roads. It may not
            be sub-rented, used for racing, towing, or transporting hazardous
            goods, or taken across borders without prior written consent.
          </Section>

          <Section title="6. Fuel &amp; mileage">
            {c.fuelPolicy}. {c.mileagePolicy}.
          </Section>

          <Section title="7. Cancellations">
            We offer free cancellation. Please notify us as early as possible via
            WhatsApp so we can free up the vehicle for other customers.
          </Section>

          <Section title="8. Liability">
            We are not liable for personal belongings left in the vehicle or for
            indirect losses. Our total liability is limited to the value of the
            rental.
          </Section>

          <Section title="9. Contact">
            Questions about these terms? Contact us at {siteConfig.email} or{' '}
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
