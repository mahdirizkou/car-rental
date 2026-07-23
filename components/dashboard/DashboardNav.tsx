'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavLink {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
  ownerOnly?: boolean;
}

const links: NavLink[] = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊', exact: true },
  { href: '/dashboard/cars', label: 'Cars', icon: '🚗' },
  { href: '/dashboard/bookings', label: 'Bookings', icon: '📅' },
  { href: '/dashboard/stats', label: 'Statistics', icon: '📈' },
  { href: '/dashboard/whatsapp', label: 'WhatsApp', icon: '💬', ownerOnly: true },
  { href: '/dashboard/team', label: 'Team', icon: '👥', ownerOnly: true },
  { href: '/dashboard/billing', label: 'Billing', icon: '💳', ownerOnly: true },
  { href: '/dashboard/settings', label: 'Settings', icon: '⚙️' },
];

/** Sidebar / top-bar navigation with active-link highlighting. */
export function DashboardNav({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname() || '';

  return (
    <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-1.5">
      {links
        .filter((link) => !link.ownerOnly || isOwner)
        .map((link) => {
          const active = link.exact
            ? pathname === link.href
            : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? 'bg-primary-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span aria-hidden="true">{link.icon}</span>
              {link.label}
            </Link>
          );
        })}
    </nav>
  );
}
