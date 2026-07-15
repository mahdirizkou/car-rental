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
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {badges.map((badge) => (
        <li
          key={badge.title}
          className="flex flex-col items-center gap-2 rounded-xl border border-slate-100 bg-white p-5 text-center shadow-sm"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-50 text-primary-600">
            <badge.icon className="h-6 w-6" />
          </span>
          <h3 className="text-sm font-semibold text-slate-900">{badge.title}</h3>
          <p className="text-xs leading-relaxed text-slate-500">{badge.description}</p>
        </li>
      ))}
    </ul>
  );
}
