import { TrustBadges } from '@/components/ui/TrustBadges';
import { siteConfig } from '@/data/config';

const points = [
  {
    emoji: '⚡',
    title: 'Book in under 3 clicks',
    text: 'Pick a car, tap “Book on WhatsApp”, send. That’s it — no accounts, no online payment.',
  },
  {
    emoji: '💬',
    title: 'Real people on WhatsApp',
    text: 'Chat directly with our team. Ask questions, tweak your booking, get instant answers.',
  },
  {
    emoji: '🚙',
    title: 'Well-maintained fleet',
    text: 'Recent-model cars, cleaned and serviced before every rental for a worry-free drive.',
  },
  {
    emoji: '📍',
    title: 'Free delivery',
    text: `We deliver to the airport, your hotel, or anywhere in ${siteConfig.city} at no extra cost.`,
  },
];

/**
 * "Why choose us" section: value props plus the reusable trust badges.
 */
export function WhyChooseUs() {
  return (
    <section className="section bg-slate-50">
      <div className="container-page">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="heading-2">Why rent with {siteConfig.brand}?</h2>
          <p className="mt-3 text-slate-500">
            We make renting a car in {siteConfig.city} simple, transparent, and
            fast — the way it should be.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {points.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
            >
              <div className="text-3xl" aria-hidden="true">
                {p.emoji}
              </div>
              <h3 className="mt-3 text-base font-bold text-slate-900">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                {p.text}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <TrustBadges />
        </div>
      </div>
    </section>
  );
}
