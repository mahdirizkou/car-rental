import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';
import { siteConfig } from '@/data/config';
import { AdminNav } from '@/components/admin/AdminNav';
import { logoutAction } from './actions';

/**
 * Layout for all authenticated admin pages: dark sidebar (top bar on mobile)
 * plus the page content. The middleware already guards /admin/*, and
 * `requireAdmin()` here is defence-in-depth for direct RSC requests.
 */
export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const email = await requireAdmin();

  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      {/* Sidebar (desktop) / top bar (mobile) */}
      <aside className="flex flex-col gap-4 bg-slate-900 p-4 lg:min-h-screen lg:w-60 lg:flex-shrink-0">
        <Link href="/admin" className="flex items-center gap-2 px-1 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600">🚗</span>
          <span className="text-sm font-bold leading-tight">
            {siteConfig.brand}
            <span className="block text-xs font-normal text-slate-400">Admin dashboard</span>
          </span>
        </Link>

        <AdminNav />

        <div className="mt-auto hidden border-t border-slate-800 pt-3 lg:block">
          <p className="truncate px-1 text-xs text-slate-400" title={email}>
            {email}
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
  );
}
