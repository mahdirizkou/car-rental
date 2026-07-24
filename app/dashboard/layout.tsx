import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Inter } from 'next/font/google';
import '../globals.css';
import { prisma } from '@/lib/db';
import { requireUser } from '@/lib/auth';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { logoutAction } from './actions';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

/**
 * Dashboard root layout. Dashboard routes live OUTSIDE the [locale] segment (no
 * /en prefix, always LTR English), so this layout supplies its own <html>/<body>
 * — the top-level app/layout.tsx is a pass-through.
 *
 * The middleware guards /dashboard/*; `requireUser()` here is defence-in-depth
 * for direct RSC requests and gives us the session's agencyId + role.
 */
export const metadata: Metadata = {
  title: {
    default: 'Dashboard',
    template: '%s · Dashboard',
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  const [user, agency] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.userId },
      select: { email: true, name: true },
    }),
    prisma.agency.findUnique({
      where: { id: session.agencyId },
      select: { name: true },
    }),
  ]);

  return (
    <html lang="en" dir="ltr" className={inter.variable}>
      <body className="min-h-screen bg-slate-100 font-sans text-slate-800 antialiased">
        <div className="flex min-h-screen flex-col lg:flex-row">
          {/* Sidebar (desktop) / top bar (mobile) */}
          <aside className="flex flex-col gap-4 bg-slate-900 p-4 lg:min-h-screen lg:w-60 lg:flex-shrink-0">
            <Link href="/dashboard" className="flex items-center gap-2 px-1 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">🚗</span>
              <span className="text-sm font-bold leading-tight">
                {agency?.name ?? 'Dashboard'}
                <span className="block text-xs font-normal text-slate-400">
                  {session.role === 'OWNER' ? 'Owner' : 'Staff'} dashboard
                </span>
              </span>
            </Link>

            <DashboardNav isOwner={session.role === 'OWNER'} />

            <div className="mt-auto hidden border-t border-slate-800 pt-3 lg:block">
              <p className="truncate px-1 text-xs text-slate-400" title={user?.email ?? ''}>
                {user?.name ? `${user.name} · ` : ''}
                {user?.email}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <form action={logoutAction} className="flex-1">
                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
                  >
                    Sign out
                  </button>
                </form>
              </div>
              <Link
                href="/en"
                className="mt-2 block px-1 text-xs text-slate-500 hover:text-slate-300"
              >
                ← View public site
              </Link>
            </div>

            {/* Mobile logout */}
            <form action={logoutAction} className="lg:hidden">
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-700"
              >
                Sign out
              </button>
            </form>
          </aside>

          {/* Main content */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </body>
    </html>
  );
}
