'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { serverClient } from '@/lib/supabase/server';

export type StudentState = { ok: boolean; message: string } | null;
const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? '').trim().slice(0, max);

async function me() {
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect('/login');
  return { db, user };
}

export async function updateProfile(_: StudentState, f: FormData): Promise<StudentState> {
  const { db, user } = await me();
  const full_name = str(f, 'full_name', 120);
  if (!full_name) return { ok: false, message: 'Please enter your name.' };
  const { error } = await db.from('profiles').update({
    full_name, phone: str(f, 'phone', 40), grade: str(f, 'grade', 40), school: str(f, 'school', 160),
  }).eq('id', user.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath('/account');
  return { ok: true, message: 'Saved.' };
}

export async function cancelBooking(f: FormData) {
  const { db } = await me();
  await db.from('bookings').update({ status: 'cancelled' }).eq('id', Number(f.get('id')));
  revalidatePath('/account');
}

export async function signOutStudent() {
  const db = await serverClient();
  await db.auth.signOut();
  redirect('/');
}

/* ---------------------------- Booking ---------------------------- */
export async function createBooking(_: StudentState, f: FormData): Promise<StudentState> {
  const { db } = await me();
  const plan_id = Number(f.get('plan_id'));
  if (!plan_id) return { ok: false, message: 'Please choose a class or session.' };
  const preferred_date = str(f, 'preferred_date', 10);
  const { data, error } = await db.from('bookings').insert({
    plan_id,
    preferred_date: preferred_date || null,
    preferred_time: str(f, 'preferred_time', 40),
    topic: str(f, 'topic', 200),
    message: str(f, 'message', 2000),
  }).select('id').single();
  if (error || !data) return { ok: false, message: error?.message.includes('PLAN_NOT_FOUND') ? 'That plan is no longer available.' : 'Could not save your request. Please try again.' };
  redirect(`/book/${data.id}/pay`);
}

export async function submitPayment(_: StudentState, f: FormData): Promise<StudentState> {
  const { db, user } = await me();
  const id = Number(f.get('id'));
  const screenshot = str(f, 'payment_screenshot', 300);
  const ref = str(f, 'payment_ref', 100);
  if (!screenshot && !ref) return { ok: false, message: 'Please upload the payment screenshot or enter the transaction ID.' };
  if (screenshot && !screenshot.startsWith(`${user.id}/`)) return { ok: false, message: 'Invalid upload. Please upload again.' };
  const { error } = await db.from('bookings').update({
    status: 'payment_submitted', payment_method: str(f, 'payment_method', 40), payment_ref: ref, payment_screenshot: screenshot,
  }).eq('id', id);
  if (error) return { ok: false, message: 'Could not save. Please try again.' };
  revalidatePath('/account');
  redirect('/account?paid=1');
}
