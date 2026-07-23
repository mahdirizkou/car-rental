import Link from 'next/link';

/**
 * Post-signup guided checklist shown on the dashboard until the agency is set up:
 * add a first car, connect WhatsApp, and choose a plan. Each step self-completes
 * from the agency's real state; the whole card hides once everything is done.
 */
export function OnboardingChecklist({
  hasCar,
  whatsappConnected,
  hasPaidPlan,
  isOwner,
}: {
  hasCar: boolean;
  whatsappConnected: boolean;
  hasPaidPlan: boolean;
  isOwner: boolean;
}) {
  const steps = [
    {
      done: hasCar,
      title: 'Add your first car',
      desc: 'Build your fleet so customers can browse and book.',
      href: '/dashboard/cars/new',
      cta: 'Add a car',
      show: true,
    },
    {
      done: whatsappConnected,
      title: 'Connect WhatsApp',
      desc: 'Let the AI receptionist answer customers and take bookings.',
      href: '/dashboard/whatsapp',
      cta: 'Connect',
      show: isOwner,
    },
    {
      done: hasPaidPlan,
      title: 'Choose a plan',
      desc: 'Pick a subscription before your trial ends.',
      href: '/dashboard/billing',
      cta: 'View plans',
      show: isOwner,
    },
  ].filter((s) => s.show);

  const remaining = steps.filter((s) => !s.done).length;
  if (remaining === 0) return null;

  const total = steps.length;
  const completed = total - remaining;

  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-primary-200 bg-primary-50/50 shadow-sm">
      <div className="flex items-center justify-between border-b border-primary-100 px-5 py-3">
        <h2 className="text-sm font-bold text-slate-900">Get set up</h2>
        <span className="text-xs font-semibold text-primary-700">
          {completed} of {total} done
        </span>
      </div>
      <ul className="divide-y divide-primary-100">
        {steps.map((step) => (
          <li key={step.title} className="flex items-center gap-3 px-5 py-3">
            <span
              aria-hidden="true"
              className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-sm ${
                step.done ? 'bg-emerald-500 text-white' : 'border-2 border-slate-300 bg-white'
              }`}
            >
              {step.done ? '✓' : ''}
            </span>
            <div className="min-w-0 flex-1">
              <p className={`text-sm font-semibold ${step.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                {step.title}
              </p>
              {!step.done && <p className="text-xs text-slate-500">{step.desc}</p>}
            </div>
            {!step.done && (
              <Link
                href={step.href}
                className="flex-shrink-0 rounded-lg bg-primary-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-primary-700"
              >
                {step.cta}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
