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
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  // Build the schema from crumbs that have a path (plus the current page).
  const schemaCrumbs = items.map((c) => ({
    name: c.name,
    path: c.href ?? '',
  }));

  return (
    <nav aria-label="Breadcrumb" className="container-page py-4">
      <JsonLd data={breadcrumbSchema(schemaCrumbs)} />
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={i} className="flex items-center gap-1.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-primary-600">
                  {item.name}
                </Link>
              ) : (
                <span
                  className={isLast ? 'font-medium text-slate-700' : ''}
                  aria-current={isLast ? 'page' : undefined}
                >
                  {item.name}
                </span>
              )}
              {!isLast && (
                <ChevronRightIcon className="h-4 w-4 text-slate-300 rtl:rotate-180" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
