'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, ChevronLeft, ChevronRight, Clock, Flag, Loader2, Lock, Send } from 'lucide-react';
import Markdown from '../Markdown';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import ResultView, { type MockResult } from './ResultView';

import type { MockSection } from '@/lib/types';

type Q = { id: number; question: string; options: string[]; marks: number; title?: string; type?: string; section?: number };
type Session = { attempt_id: number; ends_at: string; test: { title: string; duration_minutes: number; negative_mark: number; sections?: MockSection[] | null }; questions: Q[] };
type Answer = number | string;
const isAnswered = (v: Answer | undefined) => v !== undefined && !(typeof v === 'string' && !v.trim());
type DemoQ = Q & { correct_index: number | null; solution: string };

/** Full marks of the written part: in an "attempt any N" section only the N biggest count. */
function writtenTotal(qs: { type?: string; marks: number; section?: number }[], sections: MockSection[] = []) {
  let t = 0;
  const by = new Map<number, number[]>();
  for (const q of qs) if (q.type && q.type !== 'MCQ') by.set(q.section ?? 0, [...(by.get(q.section ?? 0) ?? []), q.marks]);
  for (const [si, ms] of by) { ms.sort((a, b) => b - a); const n = sections[si]?.pick || ms.length; t += ms.slice(0, n).reduce((a, b) => a + b, 0); }
  return t;
}

const fmt = (s: number) => s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(Math.max(0, s % 60)).padStart(2, '0')}`;

export default function MockRunner({ slug, title, demo }: { slug: string; title: string; demo?: { duration: number; negative: number; sections?: MockSection[]; questions: DemoQ[] } }) {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<'LOGIN_REQUIRED' | 'PREMIUM_REQUIRED' | 'NOT_FOUND' | 'OTHER' | null>(null);
  const [answers, setAnswers] = useState<Record<number, Answer>>({});
  const [flags, setFlags] = useState<Record<number, boolean>>({});
  const [idx, setIdx] = useState(0);
  const [left, setLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [demoResult, setDemoResult] = useState<MockResult | null>(null);
  const submitted = useRef(false);
  const key = session ? `mock-${session.attempt_id}` : '';

  // 1. Start (or resume) the attempt
  useEffect(() => {
    if (demo) {
      const ends = new Date(Date.now() + demo.duration * 60_000).toISOString();
      setSession({ attempt_id: 0, ends_at: ends, test: { title, duration_minutes: demo.duration, negative_mark: demo.negative, sections: demo.sections }, questions: demo.questions });
      return;
    }
    if (!isSupabaseConfigured()) { setError('OTHER'); return; }
    browserClient().rpc('start_mock', { p_slug: slug }).then(({ data, error }) => {
      if (error) {
        const m = error.message;
        setError(m.includes('LOGIN') ? 'LOGIN_REQUIRED' : m.includes('PREMIUM') ? 'PREMIUM_REQUIRED' : m.includes('NOT_FOUND') ? 'NOT_FOUND' : 'OTHER');
        return;
      }
      const s = data as Session;
      setSession(s);
      try {
        const saved = JSON.parse(localStorage.getItem(`mock-${s.attempt_id}`) ?? '{}');
        if (saved.answers) setAnswers(saved.answers);
        if (saved.flags) setFlags(saved.flags);
      } catch { /* ignore */ }
    });
  }, [slug, demo, title]);

  // 2. Remember answers on this device
  useEffect(() => {
    if (key && !demo) localStorage.setItem(key, JSON.stringify({ answers, flags }));
  }, [answers, flags, key, demo]);

  const submit = useCallback(async () => {
    if (!session || submitted.current) return;
    submitted.current = true;
    setSubmitting(true);
    if (demo) {
      let score = 0, correct = 0, wrong = 0, skipped = 0, total = 0;
      const qs = demo.questions.map((q) => {
        const v = answers[q.id];
        if (q.type && q.type !== 'MCQ') return { ...q, chosen: null, answer_text: typeof v === 'string' ? v : null };
        total += q.marks;
        const chosen = typeof v === 'number' ? v : undefined;
        if (chosen === undefined) skipped++;
        else if (chosen === q.correct_index) { correct++; score += q.marks; }
        else { wrong++; score -= q.marks * demo.negative; }
        return { ...q, chosen: chosen ?? null };
      });
      const wt = writtenTotal(demo.questions, demo.sections);
      setDemoResult({ attempt: { id: 0, score, total_marks: total, correct, wrong, skipped, rank: 1, takers: 1, started_at: '', submitted_at: new Date().toISOString(), written_total: wt, written_score: null }, test: { title, slug, negative_mark: demo.negative, sections: demo.sections }, questions: qs });
      setSubmitting(false);
      window.scrollTo({ top: 0 });
      return;
    }
    const clean = Object.fromEntries(Object.entries(answers).filter(([, v]) => isAnswered(v)));
    const { error } = await browserClient().rpc('submit_mock', { p_attempt: session.attempt_id, p_answers: clean });
    if (error) { submitted.current = false; setSubmitting(false); alert('Could not submit. Check your internet connection and try again.'); return; }
    localStorage.removeItem(key);
    router.replace(`/mock-tests/${slug}/result/${session.attempt_id}`);
  }, [session, answers, demo, key, router, slug, title]);

  // 3. Countdown; auto-submit at zero
  useEffect(() => {
    if (!session || demoResult) return;
    const tick = () => {
      const s = Math.round((new Date(session.ends_at).getTime() - Date.now()) / 1000);
      setLeft(Math.max(0, s));
      if (s <= 0) submit();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [session, submit, demoResult]);

  // Warn before leaving mid-test
  useEffect(() => {
    if (!session || demoResult) return;
    const h = (e: BeforeUnloadEvent) => { if (!submitted.current) e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [session, demoResult]);

  const answeredCount = useMemo(() => Object.values(answers).filter(isAnswered).length, [answers]);

  if (demoResult) return <ResultView r={demoResult} demo />;

  if (error) {
    const msg = {
      LOGIN_REQUIRED: { icon: Lock, t: 'Log in to take this test', d: 'Create a free account so your score and answers are saved.', a: <><Link href={`/login?next=/mock-tests/${slug}/take`} className="btn-primary">Log in</Link><Link href="/signup" className="btn-outline">Sign up free</Link></> },
      PREMIUM_REQUIRED: { icon: Lock, t: 'This is a premium test', d: 'Enroll in a class or get premium access to unlock all premium tests.', a: <Link href="/classes" className="btn-accent">See plans</Link> },
      NOT_FOUND: { icon: AlertTriangle, t: 'Test not found', d: 'It may have been removed.', a: <Link href="/mock-tests" className="btn-primary">All tests</Link> },
      OTHER: { icon: AlertTriangle, t: 'Could not start the test', d: 'Please check your connection and try again.', a: <button onClick={() => location.reload()} className="btn-primary">Try again</button> },
    }[error];
    return (
      <div className="card mx-auto max-w-lg p-10 text-center">
        <msg.icon className="mx-auto h-10 w-10 text-accent-500" />
        <h1 className="mt-4 text-2xl font-semibold">{msg.t}</h1>
        <p className="mt-2 text-slate-600">{msg.d}</p>
        <div className="mt-6 flex justify-center gap-3">{msg.a}</div>
      </div>
    );
  }

  if (!session) return <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-brand-600" /></div>;

  const q = session.questions[idx];
  const low = left < 60;
  const sections = session.test.sections ?? [];
  const sec = q && sections.length ? sections[q.section ?? 0] : undefined;
  const written = q?.type && q.type !== 'MCQ';
  const groups = sections.length ? sections.map((s, si) => ({ s, items: session.questions.map((x, i) => ({ x, i })).filter(({ x }) => (x.section ?? 0) === si) })).filter((g) => g.items.length)
    : [{ s: undefined as MockSection | undefined, items: session.questions.map((x, i) => ({ x, i })) }];

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
      {/* sticky top bar */}
      <div className="sticky top-[72px] z-20 -mx-5 flex items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-5 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:col-span-2 lg:mx-0 lg:rounded-2xl lg:border">
        <p className="min-w-0 truncate font-semibold text-brand-900">{session.test.title}{demo && <span className="ml-2 chip-accent">Demo</span>}</p>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-sm font-bold ${low ? 'animate-pulse bg-red-100 text-red-700' : 'bg-brand-50 text-brand-800'}`} aria-live="off">
            <Clock className="h-4 w-4" />{fmt(left)}
          </span>
          <button type="button" onClick={() => setConfirm(true)} disabled={submitting} className="btn-accent px-3 py-2 sm:px-5"><Send className="h-4 w-4" /><span className="hidden sm:inline">Submit</span><span className="sr-only sm:hidden">Submit test</span></button>
        </div>
      </div>

      {q && (
        <div className="card p-5 sm:p-8">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="font-display text-lg font-semibold text-accent-600">Question {idx + 1} <span className="text-sm font-normal text-slate-400">of {session.questions.length}</span></span>
            <span className="chip">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</span>
          </div>
          {sec ? <p className="mt-3 rounded-xl bg-surface px-4 py-2 text-sm text-slate-600"><span className="font-semibold text-brand-900">{sec.name}</span>{sec.sub ? ` · ${sec.sub}` : ''}{sec.pick ? <span className="ml-1 font-semibold text-accent-700"> · Attempt any {sec.pick}</span> : null}</p> : null}
          <Markdown className="prose-physics mt-4 text-[1.02rem]">{q.question}</Markdown>
          {written ? (
            <label className="mt-6 block">
              <span className="text-sm font-medium text-slate-700">Your answer</span>
              <textarea value={typeof answers[q.id] === 'string' ? (answers[q.id] as string) : ''} onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value.slice(0, 20000) }))}
                rows={q.marks >= 6 ? 14 : 8} className="input mt-2 font-[inherit] leading-relaxed" placeholder="Write your answer here. Show the formula, put in the values, and give the unit." />
              <span className="hint mt-1 block">Your teacher marks written answers and the marks appear in your result. Saved on this device as you type.</span>
            </label>
          ) : null}
          <div className={`mt-6 grid gap-3 ${written ? 'hidden' : ''}`} role="radiogroup" aria-label={`Options for question ${idx + 1}`}>
            {q.options.map((opt, oi) => {
              const on = answers[q.id] === oi;
              return (
                <button key={oi} type="button" role="radio" aria-checked={on} onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                  className={`flex items-center gap-3 rounded-xl border-2 px-4 py-3.5 text-left transition ${on ? 'border-brand-600 bg-brand-50' : 'border-slate-200 hover:border-brand-300'}`}>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${on ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{String.fromCharCode(65 + oi)}</span>
                  <Markdown className="prose-physics min-w-0 flex-1 text-slate-800 [&_p]:m-0">{opt}</Markdown>
                </button>
              );
            })}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
            <div className="flex gap-2">
              <button type="button" onClick={() => setFlags((f) => ({ ...f, [q.id]: !f[q.id] }))} className={`btn border py-2 ${flags[q.id] ? 'border-accent-300 bg-accent-50 text-accent-700' : 'border-slate-200 text-slate-600'}`}>
                <Flag className="h-4 w-4" />{flags[q.id] ? 'Marked for review' : 'Mark for review'}
              </button>
              {answers[q.id] !== undefined && !written && (
                <button type="button" onClick={() => setAnswers((a) => { const n = { ...a }; delete n[q.id]; return n; })} className="btn-ghost py-2 text-slate-500">Clear</button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)} className="btn-outline py-2"><ChevronLeft className="h-4 w-4" />Previous</button>
              {idx < session.questions.length - 1
                ? <button type="button" onClick={() => setIdx((i) => i + 1)} className="btn-primary py-2">Next<ChevronRight className="h-4 w-4" /></button>
                : <button type="button" onClick={() => setConfirm(true)} className="btn-accent py-2">Finish<Send className="h-4 w-4" /></button>}
            </div>
          </div>
        </div>
      )}

      <aside className="card h-fit p-5 lg:sticky lg:top-[150px]">
        <p className="text-sm font-semibold text-brand-900">{answeredCount} of {session.questions.length} answered</p>
        {groups.map((g, gi) => (
          <div key={gi} className="mt-4">
            {g.s ? <p className="mb-2 text-xs font-semibold tracking-wider text-slate-500 uppercase">{g.s.name}{g.s.pick ? ` · any ${g.s.pick}` : ''}</p> : null}
            <div className="grid grid-cols-6 gap-2 sm:grid-cols-10 lg:grid-cols-5">
              {g.items.map(({ x, i }) => (
                <button key={x.id} type="button" onClick={() => setIdx(i)} aria-label={`Go to question ${i + 1}`} aria-current={i === idx}
                  className={`relative flex h-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
                    i === idx ? 'ring-2 ring-brand-600 ring-offset-1' : ''} ${isAnswered(answers[x.id]) ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {i + 1}
                  {flags[x.id] && <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full border-2 border-white bg-accent-500" />}
                </button>
              ))}
            </div>
          </div>
        ))}
        <ul className="mt-4 space-y-1.5 text-xs text-slate-500">
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-brand-600" />Answered</li>
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-slate-200" />Not answered</li>
          <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-accent-500" />Marked for review</li>
        </ul>
      </aside>

      {confirm && (
        <div role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="card w-full max-w-sm p-6 text-center">
            <h2 id="confirm-title" className="text-xl font-semibold">Submit the test?</h2>
            <p className="mt-2 text-sm text-slate-600">
              You answered {answeredCount} of {session.questions.length} questions.
              {answeredCount < session.questions.length && ` ${session.questions.length - answeredCount} are still blank.`}
              {Object.values(flags).some(Boolean) && ' Some are marked for review.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <button type="button" onClick={() => setConfirm(false)} className="btn-outline">Keep working</button>
              <button type="button" onClick={() => { setConfirm(false); submit(); }} disabled={submitting} className="btn-accent">
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Submit now
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
