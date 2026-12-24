'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/admin';
import { slugify } from '@/lib/format';
import { serverClient } from '@/lib/supabase/server';
import type { Formula, MockSection } from '@/lib/types';
import { COURSE_IDS, ALL_CHAPTERS } from '@/data/courses';
import { LABS } from '@/components/lab/registry';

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
/** Course from the form, and the matching old-style grade. */
function courseOf(f: FormData) {
  const c = str(f, 'course', 30);
  const course = COURSE_IDS.includes(c) ? c : 'neb-12';
  return { course, grade: course === 'neb-11' ? 11 : 12 };
}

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
    ...courseOf(f),
    topics: f.getAll('topics').map(String).filter((t) => ALL_CHAPTERS.includes(t)).slice(0, 20),
    lab: LABS.some((l) => l.id === str(f, 'lab', 30)) ? str(f, 'lab', 30) : '',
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
    ...courseOf(f),
    in_practice: f.get('in_practice') === 'on',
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
  'teacher_name', 'teacher_photo_url', 'teacher_credentials', 'esewa_id', 'khalti_id', 'bank_details', 'payment_qr_url', 'payment_note',
  'motto', 'booking_times',
  'teacher_qualifications', 'teacher_experience', 'teacher_institutions', 'teaching_approach', 'intro_video_url', 'testimonials',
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

/* ------------------------------ Videos ----------------------------- */
const bool = (f: FormData, k: string) => f.get(k) === 'on' || f.get(k) === 'true';

export async function saveVideo(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const title = str(f, 'title', 300);
  const youtube_url = str(f, 'youtube_url', 500);
  if (!title) return { ok: false, message: 'Please add a title.' };
  if (!/youtu\.?be/.test(youtube_url)) return { ok: false, message: 'Please paste a YouTube link (youtube.com or youtu.be).' };
  const row = {
    title, youtube_url,
    note_slug: nullIfEmpty(str(f, 'note_slug', 120)),
    ...courseOf(f),
    description: str(f, 'description', 1000),
    duration_label: str(f, 'duration_label', 20),
    is_free: f.get('access') !== 'premium',
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const { error } = id ? await db.from('videos').update(row).eq('id', id) : await db.from('videos').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/videos?saved=${row.status}`);
}

export async function deleteVideo(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('videos').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/videos?deleted=1');
}

/* ---------------------------- Mock tests --------------------------- */
export async function saveMockTest(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const title = str(f, 'title', 300);
  if (!title) return { ok: false, message: 'Please add a title.' };
  const sections = json<MockSection[]>(f, 'sections', []).slice(0, 10)
    .map((s) => ({ name: String(s.name ?? '').slice(0, 60) || 'Group', sub: String(s.sub ?? '').slice(0, 120), ...(Number(s.pick) > 0 ? { pick: Math.round(Number(s.pick)) } : {}) }));
  const picked = json<{ id: number; section: number }[]>(f, 'question_ids', [])
    .filter((p) => Number.isInteger(p?.id)).map((p) => ({ id: p.id, section: Math.min(Math.max(0, Math.round(Number(p.section) || 0)), Math.max(0, sections.length - 1)) }));
  const questionIds = picked.map((p) => p.id);
  if (f.get('intent') === 'publish' && questionIds.length === 0) return { ok: false, message: 'Pick at least one question before publishing.' };
  const row = {
    title,
    slug: slugify(str(f, 'slug', 120) || title),
    description: str(f, 'description', 1000),
    ...courseOf(f),
    sections,
    duration_minutes: Math.min(600, Math.max(1, num(f, 'duration_minutes', 30))),
    negative_mark: Math.min(1, Math.max(0, num(f, 'negative_mark', 0))),
    is_free: f.get('access') !== 'premium',
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const res = id ? await db.from('mock_tests').update(row).eq('id', id).select('id').single() : await db.from('mock_tests').insert(row).select('id').single();
  if (res.error || !res.data) return { ok: false, message: friendly(res.error ?? { message: 'unknown error' }) };
  const testId = res.data.id as number;
  await db.from('mock_test_questions').delete().eq('test_id', testId);
  if (questionIds.length) {
    const { error } = await db.from('mock_test_questions').insert(picked.map((p, i) => ({ test_id: testId, question_id: p.id, section: p.section, position: i + 1 })));
    if (error) return { ok: false, message: friendly(error) };
  }
  refreshSite();
  redirect(`/admin/mock-tests?saved=${row.status}`);
}

export async function deleteMockTest(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('mock_tests').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/mock-tests?deleted=1');
}

/* ------------------------- Classes & prices ------------------------ */
export async function savePlan(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const title = str(f, 'title', 200);
  if (!title) return { ok: false, message: 'Please add a title.' };
  const kind = str(f, 'kind', 20);
  const row = {
    kind: ['one_to_one', 'online_class', 'premium'].includes(kind) ? kind : 'one_to_one',
    title,
    description: str(f, 'description', 1000),
    price_npr: Math.max(0, Math.round(num(f, 'price_npr', 0))),
    price_label: str(f, 'price_label', 60),
    features: str(f, 'features', 4000).split('\n').map((x) => x.trim()).filter(Boolean),
    premium_days: Math.max(0, Math.round(num(f, 'premium_days', 0))),
    highlight: bool(f, 'highlight'),
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const { error } = id ? await db.from('plans').update(row).eq('id', id) : await db.from('plans').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/plans?saved=${row.status}`);
}

export async function deletePlan(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('plans').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/plans?deleted=1');
}

/* ----------------------------- Bookings ---------------------------- */
export async function updateBooking(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id');
  const st = str(f, 'status', 30);
  const when = str(f, 'scheduled_at', 30);
  const link = str(f, 'meeting_link', 500);
  if (link && !/^https?:\/\//.test(link)) return { ok: false, message: 'The meeting link should start with https://' };
  const { error } = await db.from('bookings').update({
    status: st,
    meeting_link: link,
    scheduled_at: when ? new Date(`${when}:00+05:45`).toISOString() : null,
    admin_note: str(f, 'admin_note', 1000),
  }).eq('id', id);
  if (error) return { ok: false, message: friendly(error) };
  revalidatePath('/admin', 'layout');
  return { ok: true, message: st === 'confirmed' ? 'Confirmed. The student now sees it (and premium access, if the plan includes it).' : 'Saved.' };
}

export async function deleteBooking(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('bookings').delete().eq('id', num(f, 'id'));
  revalidatePath('/admin', 'layout');
  redirect('/admin/bookings?deleted=1');
}

/* ----------------------------- Students ---------------------------- */
export async function setPremium(f: FormData) {
  const { db } = await requireAdmin();
  const id = str(f, 'id', 60);
  const days = num(f, 'days', 0);
  let until: string | null = null;
  if (days > 0) {
    const { data } = await db.from('profiles').select('premium_until').eq('id', id).single();
    const from = data?.premium_until && new Date(data.premium_until) > new Date() ? new Date(data.premium_until) : new Date();
    until = new Date(from.getTime() + days * 86_400_000).toISOString();
  }
  await db.from('profiles').update({ premium_until: until }).eq('id', id);
  revalidatePath('/admin/students');
}

/* --------------------------- Live classes -------------------------- */
export async function saveLiveClass(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const start_time = str(f, 'start_time', 5);
  if (!/^[0-2]\d:[0-5]\d$/.test(start_time)) return { ok: false, message: 'Please pick a start time.' };
  const topic = str(f, 'topic', 200);
  if (!topic) return { ok: false, message: 'Please write the topic.' };
  const row = {
    day: Math.min(6, Math.max(0, Math.round(num(f, 'day', 0)))),
    start_time,
    minutes: Math.min(300, Math.max(10, Math.round(num(f, 'minutes', 60)))),
    course: courseOf(f).course,
    topic,
    status: f.get('hidden') === 'on' ? 'draft' : 'published',
  };
  const { error } = id ? await db.from('live_classes').update(row).eq('id', id) : await db.from('live_classes').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect('/admin/live?saved=published');
}

export async function deleteLiveClass(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('live_classes').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/live?deleted=1');
}

export async function saveClassLink(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const link = str(f, 'live_class_link', 500);
  if (link && !/^https:\/\//.test(link)) return { ok: false, message: 'The link should start with https://' };
  const { error } = await db.from('private_settings').upsert({ id: 1, live_class_link: link });
  if (error) return { ok: false, message: friendly(error) };
  return { ok: true, message: link ? 'Saved. Logged-in students can now join from the Live classes page.' : 'Link removed.' };
}

/* ------------------------ Old is Gold (solved) --------------------- */
export async function saveSolved(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id', 0);
  const question = str(f, 'question', 10_000);
  if (!question) return { ok: false, message: 'Please write the question.' };
  const steps = json<string[][]>(f, 'steps', [])
    .map((s) => [String(s[0] ?? '').slice(0, 300), String(s[1] ?? '').slice(0, 2000), String(s[2] ?? '').slice(0, 2000)])
    .filter((s) => s.some((x) => x.trim()))
    .slice(0, 30);
  const youtube_url = str(f, 'youtube_url', 500);
  if (youtube_url && !/youtu\.?be/.test(youtube_url)) return { ok: false, message: 'The video should be a YouTube link.' };
  const row = {
    course: courseOf(f).course,
    year: str(f, 'year', 40),
    label: str(f, 'label', 120),
    marks: Math.max(0, num(f, 'marks', 0)),
    question,
    steps,
    answer: str(f, 'answer', 2000),
    image_url: str(f, 'image_url', 1000),
    youtube_url,
    note_slug: nullIfEmpty(str(f, 'note_slug', 120)),
    sort_order: num(f, 'sort_order', 0),
    status: status(f),
  };
  const { error } = id ? await db.from('solved_questions').update(row).eq('id', id) : await db.from('solved_questions').insert(row);
  if (error) return { ok: false, message: friendly(error) };
  refreshSite();
  redirect(`/admin/solved?saved=${row.status}`);
}

export async function deleteSolved(f: FormData) {
  const { db } = await requireAdmin();
  await db.from('solved_questions').delete().eq('id', num(f, 'id'));
  refreshSite();
  redirect('/admin/solved?deleted=1');
}

/* ------------------------- Mark written answers -------------------- */
export async function markAttempt(_: FormState, f: FormData): Promise<FormState> {
  const { db } = await requireAdmin();
  const id = num(f, 'id');
  const { data: a } = await db.from('mock_attempts').select('written_total').eq('id', id).maybeSingle();
  if (!a) return { ok: false, message: 'Attempt not found.' };
  const marks = json<Record<string, number>>(f, 'marks', {});
  const score = Object.values(marks).reduce((s, v) => s + (Number(v) || 0), 0);
  const total = Number(a.written_total ?? 0);
  if (score < 0 || score > total) return { ok: false, message: `The written marks must be between 0 and ${total}.` };
  const { error } = await db.from('mock_attempts').update({
    written_score: Math.round(score * 100) / 100,
    written_feedback: str(f, 'feedback', 4000),
    marked_at: new Date().toISOString(),
  }).eq('id', id);
  if (error) return { ok: false, message: friendly(error) };
  revalidatePath('/admin', 'layout');
  redirect('/admin/marking?saved=published');
}
