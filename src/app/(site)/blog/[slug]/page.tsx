import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Markdown from '@/components/Markdown';
import { getPost, getPosts, readingMinutes } from '@/lib/content';
import { formatDate } from '@/lib/format';

export const revalidate = 300;

export async function generateStaticParams() {
  return (await getPosts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: { title: post.title, description: post.excerpt, type: 'article', images: post.cover_url ? [post.cover_url] : undefined },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  return (
    <article className="container-x max-w-3xl py-12">
      <Link href="/blog" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-900"><ArrowLeft className="h-4 w-4" />All posts</Link>
      <p className="mt-6 text-sm text-slate-500">{formatDate(post.published_at)} · {readingMinutes(post.body)} min read</p>
      <h1 className="mt-2 text-4xl leading-tight font-semibold sm:text-5xl">{post.title}</h1>
      {post.excerpt && <p className="mt-4 text-xl leading-relaxed text-slate-600">{post.excerpt}</p>}
      {post.cover_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.cover_url} alt="" className="mt-8 w-full rounded-2xl border border-slate-200" />
      )}
      <div className="mt-10"><Markdown>{post.body}</Markdown></div>
    </article>
  );
}
