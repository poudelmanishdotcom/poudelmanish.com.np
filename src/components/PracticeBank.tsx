'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle2, ChevronDown, RotateCcw, XCircle } from 'lucide-react';
import Markdown from './Markdown';
import type { Question, QuestionType } from '@/lib/types';
import { browserClient } from '@/lib/supabase/browser';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { COURSES } from '@/data/courses';

const TYPES: { key: 'All' | QuestionType; label: string }[] = [
  { key: 'All', label: 'All' },
  { key: 'MCQ', label: 'MCQ' },
  { key: 'Short', label: 'Short answer' },
  { key: 'Long', label: 'Long answer' },
  { key: 'Numerical', label: 'Numerical' },
];

export default function PracticeBank({ questions, chapters }: { questions: Question[]; chapters: { slug: string; title: string }[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const type = (params.get('type') as 'All' | QuestionType) || 'All';
  const chapter = params.get('chapter') || '';
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const [loggedIn, setLoggedIn] = useState(false);
  const course = params.get('course') || '';

  // Logged-in students: load earlier answers and save new ones.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const db = browserClient();
    db.auth.getSession().then(async ({ data }) => {
      if (!data.session) return;
      setLoggedIn(true);
      const { data: rows } = await db.from('question_attempts').select('question_id, chosen');
      if (rows?.length) setAnswers((a) => ({ ...Object.fromEntries(rows.filter((r) => r.chosen !== null).map((r) => [r.question_id, r.chosen])), ...a }));
    });
  }, []);

  const answer = (q: Question, oi: number) => {
    setAnswers((a) => ({ ...a, [q.id]: oi }));
    if (loggedIn) {
      browserClient().from('question_attempts')
        .upsert({ question_id: q.id, chosen: oi, correct: oi === q.correct_index, answered_at: new Date().toISOString() })
        .then(({ error }) => error && console.error(error));
    }
  };

  const resetAll = async () => {
    const ids = mcqs.map((q) => q.id);
    setAnswers((a) => Object.fromEntries(Object.entries(a).filter(([k]) => !ids.includes(Number(k)))));
    if (loggedIn) await browserClient().from('question_attempts').delete().in('question_id', ids);
  };

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value && value !== 'All') next.set(key, value);
    else next.delete(key);
    router.replace(`/practice${next.size ? `?${next}` : ''}`, { scroll: false });
  };

  const shown = useMemo(
    () => questions.filter((q) => (type === 'All' || q.type === type) && (!chapter || q.note_slug === chapter) && (!course || (q.course ?? (q.grade === 11 ? 'neb-11' : 'neb-12')) === course)),
    [questions, type, chapter, course],
  );
  const mcqs = shown.filter((q) => q.type === 'MCQ');
  const answered = mcqs.filter((q) => answers[q.id] !== undefined);
  const correct = answered.filter((q) => answers[q.id] === q.correct_index);
  const chapterTitle = (slug: string | null) => chapters.find((c) => c.slug === slug)?.title.split(':')[0] ?? 'General';

  return (
    <div>
      {/* Filters */}
      <div className="card flex flex-col gap-4 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Question type">
          {TYPES.map((t) => (
            <button
              key={t.key}
              type="button"
              aria-pressed={type === t.key}
              onClick={() => setParam('type', t.key)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                type === t.key ? 'border-brand-800 bg-brand-600 text-white' : 'border-slate-200 text-slate-700 hover:border-brand-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex items-center gap-2 text-sm">
          <span className="shrink-0 font-medium text-slate-700">Course</span>
          <select value={course} onChange={(e) => setParam('course', e.target.value)} className="input py-2">
            <option value="">All courses</option>
            {COURSES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <span className="shrink-0 font-medium text-slate-700">Chapter</span>
          <select value={chapter} onChange={(e) => setParam('chapter', e.target.value)} className="input py-2">
            <option value="">All chapters</option>
            {chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
        </label>
        </div>
      </div>

      {/* Score */}
      {mcqs.length > 0 && (
        <div className="sticky top-[76px] z-20 mt-5 flex items-center justify-between gap-4 rounded-2xl border border-accent-200 bg-accent-50/95 px-5 py-3 backdrop-blur">
          <p className="text-sm text-brand-900" aria-live="polite">
            <span className="font-semibold">MCQ score: {correct.length} / {mcqs.length}</span>
            <span className="ml-2 text-slate-600">({answered.length} answered{loggedIn ? ', saved to your account' : ''})</span>
          </p>
          <div className="flex items-center gap-3">
            <div className="hidden h-2 w-40 overflow-hidden rounded-full bg-white sm:block">
              <div className="h-full rounded-full bg-accent-500 transition-all" style={{ width: `${(answered.length / mcqs.length) * 100}%` }} />
            </div>
            {answered.length > 0 && (
              <button type="button" onClick={resetAll} className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-900">
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            )}
          </div>
        </div>
      )}

      {/* Questions */}
      <ol className="mt-6 space-y-5">
        {shown.map((q, i) => {
          const picked = answers[q.id];
          const isMcq = q.type === 'MCQ';
          const done = isMcq && picked !== undefined;
          const open = done || revealed[q.id];
          return (
            <li key={q.id} className="card p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-display text-base font-semibold text-accent-600">Q{i + 1}</span>
                <span className="chip">{q.type === 'MCQ' ? 'MCQ' : `${q.type} answer`.replace('Numerical answer', 'Numerical')}</span>
                <span className="chip-accent">{q.marks} {q.marks === 1 ? 'mark' : 'marks'}</span>
                <span className="text-slate-500">· {chapterTitle(q.note_slug)}</span>
              </div>
              {q.title && <h3 className="mt-3 font-sans text-base font-semibold text-brand-900">{q.title}</h3>}
              <Markdown className="prose-physics mt-2 text-[0.97rem]">{q.question}</Markdown>

              {isMcq && (
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={`Options for question ${i + 1}`}>
                  {q.options.map((opt, oi) => {
                    const isRight = oi === q.correct_index;
                    const isPicked = oi === picked;
                    let cls = 'border-slate-200 hover:border-brand-300 hover:bg-brand-50';
                    if (done && isRight) cls = 'border-emerald-300 bg-emerald-50 text-emerald-900';
                    else if (done && isPicked) cls = 'border-red-300 bg-red-50 text-red-900';
                    else if (done) cls = 'border-slate-200 opacity-60';
                    return (
                      <button
                        key={oi}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        disabled={done}
                        onClick={() => answer(q, oi)}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition disabled:cursor-default ${cls}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/20 bg-white text-xs font-semibold">
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="flex-1">{opt}</span>
                        {done && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                        {done && isPicked && !isRight && <XCircle className="h-5 w-5 text-red-600" />}
                      </button>
                    );
                  })}
                </div>
              )}

              {!isMcq && (
                <button
                  type="button"
                  aria-expanded={!!open}
                  onClick={() => setRevealed((r) => ({ ...r, [q.id]: !r[q.id] }))}
                  className="btn-outline mt-5"
                >
                  {open ? 'Hide' : 'Show'} model answer
                  <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
                </button>
              )}

              {open && q.solution && (
                <div className="mt-5 rounded-2xl border border-brand-100 bg-brand-50/50 p-5">
                  {isMcq && (
                    <p className={`mb-2 text-sm font-semibold ${picked === q.correct_index ? 'text-emerald-700' : 'text-red-700'}`}>
                      {picked === q.correct_index ? 'Correct!' : `Not quite. The answer is ${String.fromCharCode(65 + (q.correct_index ?? 0))}.`}
                    </p>
                  )}
                  <Markdown className="prose-physics text-sm">{q.solution}</Markdown>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {shown.length === 0 && <div className="card mt-6 p-10 text-center text-slate-600">No questions here yet. Try another chapter or type.</div>}
    </div>
  );
}
