import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, format, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { getAllPosts } from '@/data/blog';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

const dateLocale: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-MA' };

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  const meta = getDictionary(locale).meta;
  const vars = { city: siteConfig.city, brand: siteConfig.brand };
  return buildMetadata({
    title: format(meta.blogTitle, vars),
    description: format(meta.blogDesc, vars),
    locale,
    path: '/blog',
  });
}

export default function BlogPage({ params }: { params: { locale: Locale } }) {
  const { locale } = params;
  const dict = getDictionary(locale);
  const posts = getAllPosts();

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(dateLocale[locale], {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <>
      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.blog },
        ]}
      />

      <section className="container-page pb-16">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{dict.blog.title}</h1>
          <p className="mt-3 text-slate-500">{format(dict.blog.subtitle, { country: siteConfig.country })}</p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => {
            const url = localizedPath(locale, `/blog/${post.slug}`);
            return (
              <article key={post.slug} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                <Link href={url} className="relative block aspect-[16/9] overflow-hidden bg-slate-100">
                  <Image
                    src={post.coverImage.src}
                    alt={pick(post.coverImage.alt, locale)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    priority={i === 0}
                    loading={i === 0 ? undefined : 'lazy'}
                  />
                </Link>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-slate-400">{formatDate(post.date)} · {post.readingTime} {dict.common.minRead}</p>
                  <h2 className="mt-2 text-lg font-bold text-slate-900">
                    <Link href={url} className="hover:text-primary-600">{pick(post.title, locale)}</Link>
                  </h2>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{pick(post.excerpt, locale)}</p>
                  <Link href={url} className="mt-4 text-sm font-semibold text-primary-600 hover:underline">
                    {dict.common.readMore} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
