'use client';

import Link from 'next/link';
import { useState } from 'react';
import { CheckCircle2, Hourglass, MinusCircle, PenLine, RotateCcw, Trophy, XCircle } from 'lucide-react';
import Markdown from '../Markdown';

export type MockResult = {
  attempt: { id: number; score: number; total_marks: number; correct: number; wrong: number; skipped: number; rank: number; takers: number; started_at: string; submitted_at: string;
    written_total?: number | null; written_score?: number | null; written_feedback?: string | null; marked_at?: string | null };
  test: { title: string; slug: string; negative_mark: number; sections?: { name: string; sub?: string; pick?: number }[] | null };
  questions: { id: number; question: string; options: string[]; marks: number; correct_index: number | null; solution: string; chosen: number | null; type?: string; section?: number; answer_text?: string | null }[];
};

export default function ResultView({ r, demo = false }: { r: MockResult; demo?: boolean }) {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'skipped'>('all');
  const { attempt: a } = r;
  const wt = Number(a.written_total ?? 0);
  const marked = a.written_score !== null && a.written_score !== undefined;
  const isMcq = (q: MockResult['questions'][number]) => !q.type || q.type === 'MCQ';
  const sc = Number(a.score) + (marked ? Number(a.written_score) : 0), full = Number(a.total_marks) + (marked ? wt : 0);
  const pct = full ? Math.max(0, Math.round((sc / full) * 100)) : 0;
  const verdict = !full ? 'Your answers were sent for marking.' : pct >= 80 ? 'Excellent work!' : pct >= 60 ? 'Good job — keep going!' : pct >= 40 ? 'Nice effort. Review the solutions below.' : "Don't worry — study the solutions and try again.";
  const shown = r.questions.filter((q) => filter === 'all' || (isMcq(q) && (filter === 'wrong' ? q.chosen !== null && q.chosen !== q.correct_index : q.chosen === null)));

  return (
    <div className="space-y-8">
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 px-6 py-8 text-white sm:px-10">
          <p className="text-sm font-semibold tracking-wider text-accent-200 uppercase">{demo ? 'Demo result' : 'Your result'}</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">{r.test.title}</h1>
          <div className="mt-6 flex flex-wrap items-end gap-8">
            <div>
              <p className="font-display text-6xl font-semibold">{full ? <>{sc}<span className="text-2xl text-brand-200"> / {full}</span></> : 'Submitted'}</p>
              <p className="mt-1 text-brand-100">{verdict}</p>
            </div>
            <div className="relative h-24 w-24">
              <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90"><circle cx="18" cy="18" r="15.9" fill="none" stroke="rgb(255 255 255 / .2)" strokeWidth="3" /><circle cx="18" cy="18" r="15.9" fill="none" stroke="#fb923c" strokeWidth="3" strokeDasharray={`${pct} 100`} strokeLinecap="round" /></svg>
              <span className="absolute inset-0 flex items-center justify-center font-display text-xl font-semibold">{pct}%</span>
            </div>
            {!demo && a.takers > 0 && (
              <div className="flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3">
                <Trophy className="h-7 w-7 text-accent-300" />
                <div><p className="font-display text-2xl font-semibold">#{a.rank}</p><p className="text-xs text-brand-100">of {a.takers} students</p></div>
              </div>
            )}
          </div>
        </div>
        {wt > 0 && (
          <div className={`flex flex-wrap items-start gap-3 border-b px-6 py-4 sm:px-10 ${marked ? 'border-emerald-100 bg-emerald-50' : 'border-accent-100 bg-accent-50'}`}>
            {marked ? <PenLine className="mt-0.5 size-5 text-emerald-700" /> : <Hourglass className="mt-0.5 size-5 text-accent-700" />}
            <div className="min-w-0 flex-1 text-sm">
              {marked ? (
                <>
                  <p className="font-semibold text-emerald-900">Written answers: {Number(a.written_score)} / {wt}. Total: {Number(a.score) + Number(a.written_score)} / {Number(a.total_marks) + wt}</p>
                  {a.written_feedback ? <p className="mt-1 whitespace-pre-line text-emerald-900">{a.written_feedback}</p> : null}
                </>
              ) : (
                <p className="text-accent-900"><span className="font-semibold">Written answers ({wt} marks)</span> {demo ? 'are marked by your teacher when you take the real test.' : 'were sent to your teacher. Your marks will show here once they are checked.'} The score above is for MCQs only.</p>
              )}
            </div>
          </div>
        )}
        <dl className="grid grid-cols-3 divide-x divide-slate-100 text-center">
          <div className="py-5"><dt className="flex items-center justify-center gap-1.5 text-sm text-slate-500"><CheckCircle2 className="h-4 w-4 text-emerald-600" />Correct</dt><dd className="mt-1 font-display text-2xl font-semibold text-emerald-700">{a.correct}</dd></div>
          <div className="py-5"><dt className="flex items-center justify-center gap-1.5 text-sm text-slate-500"><XCircle className="h-4 w-4 text-red-600" />Wrong</dt><dd className="mt-1 font-display text-2xl font-semibold text-red-700">{a.wrong}</dd></div>
          <div className="py-5"><dt className="flex items-center justify-center gap-1.5 text-sm text-slate-500"><MinusCircle className="h-4 w-4 text-slate-400" />Skipped</dt><dd className="mt-1 font-display text-2xl font-semibold text-slate-700">{a.skipped}</dd></div>
        </dl>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold">Review your answers</h2>
        <div className="flex flex-wrap gap-2">
          {([['all', 'All'], ['wrong', 'Wrong'], ['skipped', 'Skipped']] as const).map(([k, l]) => (
            <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium ${filter === k ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-700'}`}>{l}</button>
          ))}
        </div>
      </div>

      <ol className="space-y-4">
        {shown.map((q) => {
          const n = r.questions.indexOf(q) + 1;
          if (!isMcq(q)) return (
            <li key={q.id} className="card border-l-4 border-l-brand-300 p-6">
              <p className="text-sm font-semibold text-slate-500">Q{n} · {q.type} answer · {q.marks} marks{r.test.sections?.[q.section ?? 0] ? ` · ${r.test.sections[q.section ?? 0].name}` : ''}</p>
              <Markdown className="prose-physics mt-2">{q.question}</Markdown>
              <div className="mt-4 rounded-xl border border-slate-200 bg-surface p-4 text-sm">
                <p className="font-semibold text-slate-700">Your answer</p>
                <p className="mt-1 whitespace-pre-wrap text-slate-800">{q.answer_text?.trim() || <span className="text-slate-400">Not attempted</span>}</p>
              </div>
              {q.solution && <div className="mt-4 rounded-xl bg-brand-50/60 p-4"><p className="mb-1 text-sm font-semibold text-brand-900">Model answer</p><Markdown className="prose-physics text-sm">{q.solution}</Markdown></div>}
            </li>
          );
          const ok = q.chosen !== null && q.chosen === q.correct_index;
          return (
            <li key={q.id} className={`card border-l-4 p-6 ${q.chosen === null ? 'border-l-slate-300' : ok ? 'border-l-emerald-500' : 'border-l-red-500'}`}>
              <p className="text-sm font-semibold text-slate-500">Q{n} · {q.chosen === null ? 'Skipped' : ok ? `Correct (+${q.marks})` : `Wrong${r.test.negative_mark ? ` (−${q.marks * r.test.negative_mark})` : ''}`}</p>
              <Markdown className="prose-physics mt-2">{q.question}</Markdown>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {q.options.map((o, oi) => (
                  <li key={oi} className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm ${oi === q.correct_index ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : oi === q.chosen ? 'border-red-300 bg-red-50 text-red-900' : 'border-slate-200 text-slate-600'}`}>
                    <span className="font-semibold">{String.fromCharCode(65 + oi)}.</span><Markdown className="prose-physics min-w-0 text-sm [&_p]:m-0">{o}</Markdown>
                    {oi === q.correct_index && <CheckCircle2 className="ml-auto h-4 w-4 text-emerald-600" />}
                    {oi === q.chosen && oi !== q.correct_index && <XCircle className="ml-auto h-4 w-4 text-red-600" />}
                  </li>
                ))}
              </ul>
              {q.solution && <div className="mt-4 rounded-xl bg-brand-50/60 p-4"><Markdown className="prose-physics text-sm">{q.solution}</Markdown></div>}
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap gap-3">
        <Link href={`/mock-tests/${r.test.slug}`} className="btn-outline"><RotateCcw className="h-4 w-4" />Back to test</Link>
        <Link href="/mock-tests" className="btn-primary">More tests</Link>
        {!demo && <Link href="/account" className="btn-ghost">My dashboard</Link>}
      </div>
    </div>
  );
}
