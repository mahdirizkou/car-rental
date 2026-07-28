import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { ShieldIcon, CheckIcon, ClockIcon, TagIcon } from '@/components/ui/icons';

/**
 * Row of trust badges shown on the homepage and car pages to build confidence.
 */
export function TrustBadges({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).trust;

  const badges = [
    { icon: ShieldIcon, title: t.insuranceTitle, description: t.insuranceDesc },
    { icon: CheckIcon, title: t.cancellationTitle, description: t.cancellationDesc },
    { icon: ClockIcon, title: t.supportTitle, description: t.supportDesc },
    { icon: TagIcon, title: t.noFeesTitle, description: t.noFeesDesc },
  ];

  return (
    <ul className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl bg-slate-200 sm:grid-cols-2 lg:grid-cols-4">
      {badges.map((badge) => (
        <li
          key={badge.title}
          className="group flex flex-col gap-3 bg-white p-6 transition-colors duration-500 ease-cinematic hover:bg-bone-50"
        >
          <badge.icon className="h-6 w-6 text-primary-600 transition-transform duration-500 ease-cinematic group-hover:-translate-y-0.5" />
          <h3 className="text-sm font-semibold text-slate-900">{badge.title}</h3>
          <p className="text-xs leading-relaxed text-slate-500">{badge.description}</p>
        </li>
      ))}
    </ul>
  );
}
