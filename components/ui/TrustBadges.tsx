import { ShieldIcon, CheckIcon, ClockIcon, TagIcon } from '@/components/ui/icons';

const badges = [
  {
    icon: ShieldIcon,
    title: 'Full Insurance',
    description: 'Collision & theft cover included on every rental.',
  },
  {
    icon: CheckIcon,
    title: 'Free Cancellation',
    description: 'Plans changed? Cancel any time at no cost.',
  },
  {
    icon: ClockIcon,
    title: '24/7 Support',
    description: 'Reach us any time, day or night, on WhatsApp.',
  },
  {
    icon: TagIcon,
    title: 'No Hidden Fees',
    description: 'The price you see is the price you pay.',
  },
];

/**
 * Row of trust badges shown on the homepage and car pages to build confidence.
 */
export function TrustBadges() {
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
          <p className="text-xs leading-relaxed text-slate-500">
            {badge.description}
          </p>
        </li>
      ))}
    </ul>
  );
}
