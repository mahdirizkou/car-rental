import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { getAllPosts, getPostBySlug } from '@/data/blog';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { articleSchema } from '@/lib/jsonld';
import { FinalCta } from '@/components/home/FinalCta';

/** Pre-render every blog post at build time (SSG). */
export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) return {};
  return buildMetadata({
    title: `${post.title} | ${siteConfig.brand}`.slice(0, 60),
    description: post.excerpt.slice(0, 155),
    path: `/blog/${post.slug}`,
    image: post.coverImage.src,
  });
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();

  return (
    <>
      {/* Article structured data */}
      <JsonLd data={articleSchema(post)} />

      <Breadcrumbs
        items={[
          { name: 'Home', href: '/' },
          { name: 'Blog', href: '/blog' },
          { name: post.title },
        ]}
      />

      <article className="container-page max-w-3xl pb-8">
        <header>
          <p className="text-sm text-slate-400">
            {formatDate(post.date)} · {post.readingTime} min read · {post.author}
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {post.title}
          </h1>
        </header>

        <div className="relative mt-6 aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100">
          <Image
            src={post.coverImage.src}
            alt={post.coverImage.alt}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 768px"
            className="object-cover"
          />
        </div>

        <div className="mt-8 space-y-5 text-lg leading-relaxed text-slate-700">
          {post.content.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="mt-10 border-t border-slate-200 pt-6">
          <Link href="/blog" className="text-sm font-semibold text-primary-600 hover:underline">
            ← Back to all articles
          </Link>
        </div>
      </article>

      <FinalCta />
    </>
  );
}
