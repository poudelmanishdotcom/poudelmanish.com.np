'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { slugify } from '@/lib/format';
import { serverClient } from '@/lib/supabase/server';
import type { Formula } from '@/lib/types';

export type FormState = { ok: boolean; message: string } | null;

const str = (f: FormData, k: string, max = 100_000) => String(f.get(k) ?? '').trim().slice(0, max);
const num = (f: FormData, k: string, fallback = 0) => {
  const n = Number(f.get(k));
  return Number.isFinite(n) ? n : fallback;
};
const status = (f: FormData) => (f.get('intent') === 'publish' ? 'published' : 'draft');
const json = <T,>(f: FormData, k: string, fallback: T): T => {
  try {
    return JSON.parse(String(f.get(k) ?? '')) as T;
  } catch {
    return fallback;
  }
};
const nullIfEmpty = (s: string) => (s ? s : null);

/** Refresh every public page so changes show up on the website immediately. */
function refreshSite() {
  revalidatePath('/', 'layout');
}

function friendly(error: { code?: string; message: string }) {
  if (error.code === '23505') return 'That web address (slug) is already used. Please change the title or slug.';
  return `Could not save: ${error.message}`;
}

/* ------------------------------ Notes ------------------------------ */
export async function saveNote(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const title = str(f, 'title', 300);
  if (!title) return { ok: false, message: 'Please add a title.' };
  const slug = slugify(str(f, 'slug', 120) || title);
  const formulas = json<Formula[]>(f, 'formulas', []).filter((x) => x.name?.trim() && x.latex?.trim());

  const row = {
    title,
    slug,
    nepali_title: str(f, 'nepali_title', 300),
    grade: num(f, 'grade', 12),
    unit: str(f, 'unit', 80) || 'Modern Physics',
    summary: str(f, 'summary', 1000),
    body: str(f, 'body'),
    formulas,
    pdf_url: nullIfEmpty(str(f, 'pdf_url', 1000)),
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const { error } = id ? await db.from('notes').update(row).eq('id', id) : await db.from('notes').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/notes?saved=${row.status}`);
}

export async function deleteNote(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('notes').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/notes?deleted=1');
}

/* ---------------------------- Questions ---------------------------- */
export async function saveQuestion(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const type = str(f, 'type', 20) as 'MCQ' | 'Short' | 'Long' | 'Numerical';
  const question = str(f, 'question', 10_000);
  if (!question) return { ok: false, message: 'Please write the question.' };

  let options: string[] = [];
  let correct: number | null = null;
  if (type === 'MCQ') {
    options = json<string[]>(f, 'options', []).map((o) => o.trim());
    correct = num(f, 'correct_index', -1);
    if (options.filter(Boolean).length < 2) return { ok: false, message: 'An MCQ needs at least two options.' };
    if (correct < 0 || !options[correct]) return { ok: false, message: 'Please tick which option is correct.' };
    // drop empty trailing options but keep the correct index valid
    while (options.length && !options[options.length - 1] && options.length - 1 > correct) options.pop();
  }

  const row = {
    note_slug: nullIfEmpty(str(f, 'note_slug', 120)),
    type,
    marks: num(f, 'marks', 1),
    title: str(f, 'title', 300),
    question,
    options,
    correct_index: correct,
    solution: str(f, 'solution'),
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const { error } = id ? await db.from('questions').update(row).eq('id', id) : await db.from('questions').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/questions?saved=${row.status}`);
}

export async function deleteQuestion(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('questions').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/questions?deleted=1');
}

/* ------------------------------ Posts ------------------------------ */
export async function savePost(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const title = str(f, 'title', 300);
  if (!title) return { ok: false, message: 'Please add a title.' };
  const st = status(f);
  const row: Record<string, unknown> = {
    title,
    slug: slugify(str(f, 'slug', 120) || title),
    excerpt: str(f, 'excerpt', 600),
    body: str(f, 'body'),
    cover_url: nullIfEmpty(str(f, 'cover_url', 1000)),
    status: st,
  };
  if (st === 'published' && !str(f, 'published_at')) row.published_at = new Date().toISOString();
  const { error } = id ? await db.from('posts').update(row).eq('id', id) : await db.from('posts').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/blog?saved=${st}`);
}

export async function deletePost(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('posts').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/blog?deleted=1');
}

/* ---------------------------- Downloads ---------------------------- */
export async function saveResource(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const title = str(f, 'title', 300);
  const file_url = str(f, 'file_url', 1000);
  if (!title) return { ok: false, message: 'Please add a title.' };
  if (!file_url) return { ok: false, message: 'Please upload the PDF first.' };
  const { error } = await db.from('resources').insert({
    title,
    file_url,
    description: str(f, 'description', 1000),
    unit: str(f, 'unit', 80),
    grade: num(f, 'grade', 12),
    status: 'published',
  });
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect('/admin/downloads?saved=published');
}

export async function deleteResource(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('resources').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/downloads?deleted=1');
}

/* ----------------------------- Inbox ------------------------------- */
export async function toggleRead(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('messages').update({ is_read: f.get('is_read') === 'true' }).eq('id', num(f, 'id'));
  revalidatePath('/admin', 'layout');
}

export async function deleteMessage(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('messages').delete().eq('id', num(f, 'id'));
  revalidatePath('/admin', 'layout');
}

/* ---------------------------- Settings ----------------------------- */
const SETTING_KEYS = [
  'site_name', 'tagline', 'hero_title', 'hero_subtitle', 'about_title', 'about_body',
  'phone', 'whatsapp', 'email', 'location', 'facebook', 'youtube', 'announcement',
] as const;

export async function saveSettings(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const value = Object.fromEntries(SETTING_KEYS.map((k) => [k, str(f, k, 5000)]));
  const { error } = await db.from('settings').upsert({ id: 1, value });
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  return { ok: true, message: 'Saved. The website is updated.' };
}

/* ------------------------------ Auth ------------------------------- */
export async function signOut() {
  const db = await serverClient();
  await db.auth.signOut();
  redirect('/admin/login');
}
