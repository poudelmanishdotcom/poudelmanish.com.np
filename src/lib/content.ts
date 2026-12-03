import { cache } from 'react';
import seed from '@/data/seed.json';
import { publicClient } from './supabase/public';
import type { Note, Post, Question, Resource, SiteSettings } from './types';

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
  if (!db) return demo.questions.filter((q) => q.status === 'published');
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

export { readingMinutes } from './format';
