import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { getPosts, readingMinutes } from '@/lib/content';
import { formatDate } from '@/lib/format';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Physics Blog & Study Tips',
  description: 'Study plans, exam tips and short physics explainers for NEB Class 12 students.',
  alternates: { canonical: '/blog' },
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <>
      <PageHeader eyebrow="Blog · Study tips" title="Learn smarter, not longer">
        Short guides on how to study physics, exam strategy and tricky concepts.
      </PageHeader>
      <section className="container-x py-10">
        {posts.length === 0 && <p className="text-slate-600">New posts are coming soon.</p>}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
              {p.cover_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.cover_url} alt="" className="aspect-[16/9] w-full object-cover" loading="lazy" />
              ) : (
                <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-brand-900 to-brand-700">
                  <span className="font-display text-5xl text-accent-300">Φ</span>
                </div>
              )}
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs text-slate-500">{formatDate(p.published_at)} · {readingMinutes(p.body)} min read</p>
                <h2 className="mt-2 text-xl leading-snug font-semibold group-hover:text-brand-700">{p.title}</h2>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600">{p.excerpt}</p>
                <span className="mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold text-brand-700">Read <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
