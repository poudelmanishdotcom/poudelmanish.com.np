'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Bookmark, BookmarkCheck, CheckCircle2, Circle } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/** "Mark as complete" and "Bookmark" for a chapter. Only shown to logged-in students. */
export default function NoteActions({ slug }: { slug: string }) {
  const [user, setUser] = useState<string | null | undefined>(undefined);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured()) { setUser(null); return; }
    const db = browserClient();
    db.auth.getSession().then(async ({ data }) => {
      const id = data.session?.user.id ?? null;
      setUser(id);
      if (!id) return;
      const [p, b] = await Promise.all([
        db.from('note_progress').select('note_slug').eq('note_slug', slug).maybeSingle(),
        db.from('bookmarks').select('note_slug').eq('note_slug', slug).maybeSingle(),
      ]);
      setDone(Boolean(p.data)); setSaved(Boolean(b.data));
    });
  }, [slug]);

  if (user === undefined) return <div className="h-[92px]" />;
  if (!user) {
    if (!isSupabaseConfigured()) return null;
    return (
      <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm text-brand-900">
        <Link href={`/login?next=/notes/${slug}`} className="font-semibold text-brand-600 underline">Log in</Link> or{' '}
        <Link href="/signup" className="font-semibold text-brand-600 underline">sign up free</Link> to track your progress.
      </p>
    );
  }

  const toggle = async (table: 'note_progress' | 'bookmarks', on: boolean, set: (v: boolean) => void) => {
    setBusy(true);
    const db = browserClient();
    const { error } = on ? await db.from(table).delete().eq('note_slug', slug) : await db.from(table).insert({ note_slug: slug });
    if (!error) set(!on);
    setBusy(false);
  };

  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" disabled={busy} aria-pressed={done} onClick={() => toggle('note_progress', done, setDone)}
        className={`btn border py-2.5 ${done ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 text-slate-700 hover:border-emerald-300'}`}>
        {done ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}{done ? 'Completed' : 'Mark complete'}
      </button>
      <button type="button" disabled={busy} aria-pressed={saved} onClick={() => toggle('bookmarks', saved, setSaved)}
        className={`btn border py-2.5 ${saved ? 'border-accent-300 bg-accent-50 text-accent-700' : 'border-slate-200 text-slate-700 hover:border-accent-300'}`}>
        {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}{saved ? 'Saved' : 'Bookmark'}
      </button>
    </div>
  );
}
