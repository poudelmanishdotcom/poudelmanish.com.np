import 'server-only';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from './supabase/env';
import { serverClient } from './supabase/server';
import type { Profile } from './types';

/** The logged-in student (or null). Safe to call in demo mode. */
export const currentUser = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const db = await serverClient();
  const { data: { user } } = await db.auth.getUser();
  return user;
});

/** For pages that need a logged-in student. */
export async function requireStudent(next: string) {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const db = await serverClient();
  const { data } = await db.from('profiles').select('*').eq('id', user.id).maybeSingle();
  const profile = (data as Profile | null) ?? {
    id: user.id, email: user.email ?? '', full_name: '', phone: '', grade: 'Class 12', school: '', premium_until: null, created_at: '',
  };
  return { db, user, profile };
}

export const isPremium = (p: Pick<Profile, 'premium_until'> | null) => Boolean(p?.premium_until && new Date(p.premium_until) > new Date());
