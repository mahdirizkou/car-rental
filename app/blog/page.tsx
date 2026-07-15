import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { siteConfig } from '@/data/config';
import { buildMetadata } from '@/lib/seo';
import { getAllPosts } from '@/data/blog';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const metadata: Metadata = buildMetadata({
  title: `Blog — Travel Tips & Car Rental Guides | ${siteConfig.brand}`,
  description: `Road trip ideas, driving tips and car rental guides for ${siteConfig.city} and beyond. Make the most of your trip with ${siteConfig.brand}.`,
  path: '/blog',
});

/** Format an ISO date for display, e.g. "25 June 2026". */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <>
      <Breadcrumbs items={[{ name: 'Home', href: '/' }, { name: 'Blog' }]} />

      <section className="container-page pb-16">
        <header className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Travel tips &amp; guides
          </h1>
          <p className="mt-3 text-slate-500">
            Ideas and advice to help you make the most of your rental car in{' '}
            {siteConfig.country}.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <article
              key={post.slug}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
            >
              <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-slate-100">
                <Image
                  src={post.coverImage.src}
                  alt={post.coverImage.alt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  priority={i === 0}
                  loading={i === 0 ? undefined : 'lazy'}
                />
              </Link>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-400">
                  {formatDate(post.date)} · {post.readingTime} min read
                </p>
                <h2 className="mt-2 text-lg font-bold text-slate-900">
                  <Link href={`/blog/${post.slug}`} className="hover:text-primary-600">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">
                  {post.excerpt}
                </p>
                <Link
                  href={`/blog/${post.slug}`}
                  className="mt-4 text-sm font-semibold text-primary-600 hover:underline"
                >
                  Read more →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
