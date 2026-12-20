'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/* Chapter "done" ticks. Saved to the student's account when logged in, else in this browser. */
type Ctx = { done: Set<string>; toggle: (ch: string) => void };
const C = createContext<Ctx>({ done: new Set(), toggle: () => {} });
const key = (course: string) => `pm-done-${course}`;

export function ProgressProvider({ course, children }: { course: string; children: React.ReactNode }) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [user, setUser] = useState(false);
  useEffect(() => {
    try { setDone(new Set(JSON.parse(localStorage.getItem(key(course)) || '[]'))); } catch {}
    if (!isSupabaseConfigured()) return;
    const db = browserClient();
    db.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      setUser(true);
      const { data: rows } = await db.from('chapter_progress').select('chapter').eq('course', course);
      if (rows) setDone(new Set(rows.map((r) => r.chapter as string)));
    });
  }, [course]);
  const toggle = (ch: string) => {
    setDone((old) => {
      const next = new Set(old); const on = !next.has(ch);
      if (on) next.add(ch); else next.delete(ch);
      localStorage.setItem(key(course), JSON.stringify([...next]));
      if (user) {
        const db = browserClient();
        (on ? db.from('chapter_progress').upsert({ course, chapter: ch }) : db.from('chapter_progress').delete().eq('course', course).eq('chapter', ch))
          .then(({ error }) => error && console.error(error));
      }
      return next;
    });
  };
  return <C.Provider value={{ done, toggle }}>{children}</C.Provider>;
}

export function ChapterTick({ chapter }: { chapter: string }) {
  const { done, toggle } = useContext(C);
  const on = done.has(chapter);
  return (
    <button type="button" onClick={() => toggle(chapter)} aria-pressed={on} aria-label={`Mark ${chapter} as ${on ? 'not done' : 'done'}`}
      className={`grid size-6 shrink-0 place-items-center rounded-md border transition ${on ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 bg-white hover:border-brand-400'}`}>
      {on ? <Check className="size-4" /> : null}
    </button>
  );
}

export function ProgressBar({ total }: { total: number }) {
  const { done } = useContext(C);
  const pct = total ? Math.round((done.size / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Your progress</span><span className="font-semibold text-brand-900">{done.size} / {total} chapters</span></div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
