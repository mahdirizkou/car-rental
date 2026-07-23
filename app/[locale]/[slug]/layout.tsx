import Link from 'next/link';
import { getAgencyBySlug } from '@/lib/tenant';

/**
 * Minimal chrome for a per-agency public storefront: the agency's own name as a
 * header (not the platform brand) and a light footer. Deliberately does NOT
 * render the marketing Header/Footer/FloatingWhatsApp — those belong to the
 * platform site, not to a tenant's storefront.
 */
export default async function StorefrontLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { locale: string; slug: string };
}) {
  const agency = await getAgencyBySlug(params.slug);
  const home = `/${params.locale}/${params.slug}`;

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-4">
          <Link href={home} className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">🚗</span>
            {agency?.name ?? 'Car rental'}
          </Link>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-slate-500">
          {agency ? (
            <p>
              © {new Date().getFullYear()} {agency.name}
              {agency.phone ? ` · ${agency.phone}` : ''}
              {agency.email ? ` · ${agency.email}` : ''}
            </p>
          ) : null}
        </div>
      </footer>
    </div>
  );
}
