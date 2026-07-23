import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { locales, isLocale, type Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/getDictionary';
import { pick, pickList, localizedPath } from '@/i18n';
import { buildMetadata } from '@/lib/seo';
import { getAllPosts, getPostBySlug } from '@/data/blog';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { articleSchema } from '@/lib/jsonld';
import { FinalCta } from '@/components/home/FinalCta';

const dateLocale: Record<Locale, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-MA' };

/** Pre-render every blog post in every language (SSG). */
export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getAllPosts().map((post) => ({ locale, slug: post.slug })),
  );
}

export function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) return {};
  const locale = (isLocale(params.locale) ? params.locale : 'en') as Locale;
  return buildMetadata({
    title: `${pick(post.title, locale)} | ${siteConfig.brand}`.slice(0, 65),
    description: pick(post.excerpt, locale).slice(0, 155),
    locale,
    path: `/blog/${post.slug}`,
    image: post.coverImage.src,
  });
}

export default function BlogPostPage({
  params,
}: {
  params: { locale: Locale; slug: string };
}) {
  const { locale, slug } = params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const dict = getDictionary(locale);
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(dateLocale[locale], {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

  return (
    <>
      <JsonLd data={articleSchema(post, locale)} />

      <Breadcrumbs
        items={[
          { name: dict.breadcrumb.home, href: localizedPath(locale, '/') },
          { name: dict.breadcrumb.blog, href: localizedPath(locale, '/blog') },
          { name: pick(post.title, locale) },
        ]}
      />

      <article className="container-page max-w-3xl pb-8">
        <header>
          <p className="text-sm text-slate-400">
            {formatDate(post.date)} · {post.readingTime} {dict.common.minRead} · {post.author}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {pick(post.title, locale)}
          </h1>
        </header>

        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
          <Image
            src={post.coverImage.src}
            alt={pick(post.coverImage.alt, locale)}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="mt-8 space-y-5 text-lg leading-relaxed text-slate-700">
          {pickList(post.content, locale).map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <Link href={localizedPath(locale, '/blog')} className="text-sm font-semibold text-primary-600 hover:underline">
            {dict.blog.backToAll}
          </Link>
        </div>
      </article>

      <FinalCta locale={locale} />
    </>
  );
}
