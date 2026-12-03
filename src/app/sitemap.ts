import type { MetadataRoute } from 'next';
import { getNotes, getPosts } from '@/lib/content';
import { SITE_URL } from '@/lib/supabase/env';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [notes, posts] = await Promise.all([getNotes(), getPosts()]);
  const pages = ['', '/notes', '/practice', '/lab', '/formulas', '/downloads', '/blog', '/about'].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...notes.map((n) => ({ url: `${SITE_URL}/notes/${n.slug}`, lastModified: n.updated_at, priority: 0.9 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated_at ?? p.published_at ?? undefined, priority: 0.6 })),
  ];
}
