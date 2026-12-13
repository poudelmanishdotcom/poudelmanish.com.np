import type { MetadataRoute } from 'next';
import { getMockTests, getNotes, getPosts } from '@/lib/content';
import { SITE_URL } from '@/lib/supabase/env';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [notes, posts, tests] = await Promise.all([getNotes(), getPosts(), getMockTests()]);
  const pages = ['', '/notes', '/videos', '/practice', '/mock-tests', '/classes', '/lab', '/formulas', '/downloads', '/blog', '/about'].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...notes.map((n) => ({ url: `${SITE_URL}/notes/${n.slug}`, lastModified: n.updated_at, priority: 0.9 })),
    ...tests.map((t) => ({ url: `${SITE_URL}/mock-tests/${t.slug}`, priority: 0.7 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.updated_at ?? p.published_at ?? undefined, priority: 0.6 })),
  ];
}
