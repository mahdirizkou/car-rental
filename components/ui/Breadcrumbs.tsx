import Link from 'next/link';
import { ChevronRightIcon } from '@/components/ui/icons';
import { JsonLd } from '@/components/seo/JsonLd';
import { breadcrumbSchema } from '@/lib/jsonld';

export interface Crumb {
  name: string;
  /** Site-relative path, e.g. "/cars". Omit href on the current page. */
  href?: string;
}

/**
 * Accessible breadcrumb trail with BreadcrumbList structured data.
 * Always include "Home" as the first crumb.
 */
export function Breadcrumbs({
  items,
  tone = 'light',
  className = '',
}: {
  items: Crumb[];
  /** `dark` = rendered on a dark cinematic band (PageHero). */
  tone?: 'light' | 'dark';
  className?: string;
}) {
  const dark = tone === 'dark';
  // Build the schema from crumbs that have a path (plus the current page).
  const schemaCrumbs = items.map((c) => ({
    name: c.name,
    path: c.href ?? '',
  }));

  return (
    <nav aria-label="Breadcrumb" className={`container-page py-4 ${className}`}>
      <JsonLd data={breadcrumbSchema(schemaCrumbs)} />
      <ol
        className={`flex flex-wrap items-center gap-1.5 text-xs uppercase tracking-[0.12em] ${
          dark ? 'text-white/60' : 'text-slate-500'
        }`}
      >
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className={`link-underline ${dark ? 'hover:text-white' : 'hover:text-primary-600'}`}
                >
                  {item.name}
                </Link>
              ) : (
                <span
                  className={isLast ? (dark ? 'font-medium text-white' : 'font-medium text-slate-700') : ''}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.name}
                </span>
              )}
              {!isLast && (
                <ChevronRightIcon
                  className={`h-3.5 w-3.5 rtl:rotate-180 ${dark ? 'text-white/25' : 'text-slate-300'}`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
