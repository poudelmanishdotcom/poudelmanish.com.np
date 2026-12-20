import { cache } from 'react';
import seed from '@/data/seed.json';
import { publicClient } from './supabase/public';
import type { LiveClass, MockTest, Note, Plan, Post, Question, Resource, SiteSettings, Solved, Video } from './types';

/*
 * One place that the public website reads content from.
 * - With Supabase keys set: reads PUBLISHED rows from the database.
 * - Without keys (demo mode): uses the built-in starter content in src/data/seed.json.
 */

const demo = seed as unknown as {
  notes: Note[];
  questions: Question[];
  posts: Post[];
  resources: Resource[];
  settings: SiteSettings;
  plans: Omit<Plan, 'id' | 'status'>[];
  mock_tests: (Omit<MockTest, 'id' | 'question_count'> & { question_types: string[]; links?: unknown[] })[];
  videos: Video[];
  live_classes: LiveClass[];
  solved: (Omit<Solved, 'id'> & { seed_key: string })[];
};

const DEFAULT_SETTINGS: SiteSettings = demo.settings;

function warn(where: string, error: unknown) {
  console.error(`[content] ${where} failed:`, error);
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const db = publicClient();
  if (!db) return DEFAULT_SETTINGS;
  const { data, error } = await db.from('settings').select('value').eq('id', 1).maybeSingle();
  if (error) warn('settings', error);
  return { ...DEFAULT_SETTINGS, ...((data?.value as Partial<SiteSettings>) ?? {}) };
});

export const getNotes = cache(async (): Promise<Note[]> => {
  const db = publicClient();
  if (!db) return demo.notes.filter((n) => n.status === 'published');
  const { data, error } = await db
    .from('notes')
    .select('*')
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('updated_at', { ascending: false });
  if (error) warn('notes', error);
  return (data as Note[]) ?? [];
});

export const getNote = cache(async (slug: string): Promise<Note | null> => {
  const notes = await getNotes();
  return notes.find((n) => n.slug === slug) ?? null;
});

export const getQuestions = cache(async (): Promise<Question[]> => {
  const db = publicClient();
  if (!db) return demo.questions.filter((q) => q.status === 'published' && q.in_practice !== false);
  const { data, error } = await db
    .from('questions')
    .select('*')
    .eq('status', 'published')
    .order('sort_order', { ascending: true })
    .order('id', { ascending: true });
  if (error) warn('questions', error);
  return ((data as Question[]) ?? []).map((q) => ({ ...q, marks: Number(q.marks) }));
});

export const getPosts = cache(async (): Promise<Post[]> => {
  const db = publicClient();
  if (!db) return demo.posts.filter((p) => p.status === 'published');
  const { data, error } = await db
    .from('posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });
  if (error) warn('posts', error);
  return (data as Post[]) ?? [];
});

export const getPost = cache(async (slug: string): Promise<Post | null> => {
  const posts = await getPosts();
  return posts.find((p) => p.slug === slug) ?? null;
});

export const getResources = cache(async (): Promise<Resource[]> => {
  const db = publicClient();
  if (!db) return demo.resources;
  const { data, error } = await db
    .from('resources')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });
  if (error) warn('resources', error);
  return (data as Resource[]) ?? [];
});

export const getPlans = cache(async (): Promise<Plan[]> => {
  const db = publicClient();
  if (!db) return demo.plans.map((p, i) => ({ ...p, id: i + 1, status: 'published' as const }));
  const { data, error } = await db.from('plans').select('*').eq('status', 'published').order('sort_order').order('id');
  if (error) warn('plans', error);
  return (data as Plan[]) ?? [];
});

export const getMockTests = cache(async (): Promise<MockTest[]> => {
  const db = publicClient();
  if (!db) {
    const quick = demo.questions.filter((q) => q.type === 'MCQ' && !q.seed_key).length;
    return demo.mock_tests.map(({ links, question_types: _qt, ...t }, i) => ({ ...t, id: i + 1, question_count: links?.length ?? quick }));
  }
  const { data, error } = await db.from('mock_test_summary').select('*').order('sort_order').order('id');
  if (error) warn('mock tests', error);
  return ((data as MockTest[]) ?? []).map((t) => ({ ...t, negative_mark: Number(t.negative_mark) }));
});

export const getMockTest = cache(async (slug: string) => (await getMockTests()).find((t) => t.slug === slug) ?? null);

export async function getLeaderboard(testId: number) {
  const db = publicClient();
  if (!db) return [];
  const { data } = await db.rpc('mock_leaderboard', { p_test: testId });
  return (data as { name: string; score: number; total_marks: number; minutes: number }[]) ?? [];
}

/** Public video list (premium links hidden). */
export const getVideosPublic = cache(async (): Promise<Video[]> => {
  const db = publicClient();
  if (!db) return demo.videos;
  const { data, error } = await db.rpc('list_videos');
  if (error) warn('videos', error);
  return (data as Video[]) ?? [];
});

export const getLiveClasses = cache(async (): Promise<LiveClass[]> => {
  const db = publicClient();
  if (!db) return demo.live_classes;
  const { data, error } = await db.from('live_classes').select('*').eq('status', 'published').order('day').order('start_time');
  if (error) warn('live classes', error);
  return (data as LiveClass[]) ?? [];
});

export const getSolved = cache(async (): Promise<Solved[]> => {
  const db = publicClient();
  if (!db) return demo.solved.map((s, i) => ({ ...s, id: i + 1 }));
  const { data, error } = await db.from('solved_questions').select('*').eq('status', 'published').order('sort_order').order('id');
  if (error) warn('solved questions', error);
  return ((data as Solved[]) ?? []).map((s) => ({ ...s, marks: Number(s.marks) }));
});

/** Demo mode only: the questions of a built-in test, with their section. */
export function demoTestQuestions(slug: string) {
  const t = demo.mock_tests.find((x) => x.slug === slug);
  const links = (t?.links ?? []) as { seed_key: string; section: number; position: number }[];
  if (!links.length) return demo.questions.filter((q) => q.type === 'MCQ' && !q.seed_key).map((q) => ({ ...q, section: 0 }));
  const byKey = new Map(demo.questions.map((q) => [q.seed_key, q]));
  return links.flatMap((l) => { const q = byKey.get(l.seed_key); return q ? [{ ...q, section: l.section }] : []; });
}

/** Notes that cover a syllabus chapter. */
export async function getNotesForChapter(chapter: string) {
  return (await getNotes()).filter((n) => n.topics?.includes(chapter));
}

export { readingMinutes } from './format';
