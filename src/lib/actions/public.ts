'use server';

import { publicClient } from '@/lib/supabase/public';

export type AskState = { ok: boolean; message: string } | null;

const clip = (v: FormDataEntryValue | null, max: number) => String(v ?? '').trim().slice(0, max);

export async function sendQuestion(_prev: AskState, form: FormData): Promise<AskState> {
  // Hidden "website" field: real people leave it empty, spam bots fill it in.
  if (clip(form.get('website'), 100)) return { ok: true, message: 'Thank you! Your question has been sent.' };

  const row = {
    name: clip(form.get('name'), 120),
    grade: clip(form.get('grade'), 40),
    unit: clip(form.get('unit'), 60),
    school: clip(form.get('school'), 160),
    contact: clip(form.get('contact'), 160),
    question: clip(form.get('question'), 4000),
  };
  if (!row.name) return { ok: false, message: 'Please write your name.' };
  if (row.question.length < 5) return { ok: false, message: 'Please write your question (at least a few words).' };

  const db = publicClient();
  if (!db) return { ok: false, message: 'The question box is not connected yet. Please contact your teacher directly.' };

  const { error } = await db.from('messages').insert(row);
  if (error) {
    console.error('[ask] insert failed', error);
    return { ok: false, message: 'Sorry, something went wrong. Please try again in a minute.' };
  }
  return { ok: true, message: 'Thank you! Your question has been sent. You will get a reply soon.' };
}
