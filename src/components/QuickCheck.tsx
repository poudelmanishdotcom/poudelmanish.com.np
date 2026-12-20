'use client';

import { useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import Markdown from './Markdown';
import type { Question } from '@/lib/types';

/** A short MCQ check with explanations, used on notes and lesson pages. */
export default function QuickCheck({ questions, title = 'Quick check' }: { questions: Question[]; title?: string }) {
  const [picked, setPicked] = useState<Record<number, number>>({});
  if (!questions.length) return null;
  const done = Object.keys(picked).length;
  const right = questions.filter((q) => picked[q.id] === q.correct_index).length;
  return (
    <section id="mcq" aria-labelledby="mcq-title" className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="mcq-title" className="text-2xl font-semibold">{title}</h2>
        <p className="text-sm text-slate-600" aria-live="polite">
          {done ? <><span className="font-semibold text-brand-900">{right} / {questions.length}</span> correct</> : `${questions.length} questions`}
          {done ? <button type="button" onClick={() => setPicked({})} className="ml-3 inline-flex items-center gap-1 font-medium text-brand-700"><RotateCcw className="size-3.5" />Try again</button> : null}
        </p>
      </div>
      <ol className="mt-5 space-y-4">
        {questions.map((q, i) => {
          const p = picked[q.id], answered = p !== undefined;
          return (
            <li key={q.id} className="card p-5">
              <div className="flex gap-3">
                <span className="font-display text-lg font-semibold text-accent-600">{i + 1}.</span>
                <Markdown className="prose-physics min-w-0 flex-1 text-[0.97rem] [&>p:first-child]:mt-0">{q.question}</Markdown>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={`Options for question ${i + 1}`}>
                {q.options.map((o, oi) => {
                  const ok = oi === q.correct_index, me = oi === p;
                  const cls = !answered ? 'border-slate-200 hover:border-brand-300 hover:bg-brand-50'
                    : ok ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : me ? 'border-red-300 bg-red-50 text-red-900' : 'border-slate-200 opacity-60';
                  return (
                    <button key={oi} type="button" role="radio" aria-checked={me} disabled={answered}
                      onClick={() => setPicked((x) => ({ ...x, [q.id]: oi }))}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition disabled:cursor-default ${cls}`}>
                      <span className="grid size-7 shrink-0 place-items-center rounded-full border border-current/20 bg-white text-xs font-semibold">{String.fromCharCode(65 + oi)}</span>
                      <Markdown className="prose-physics min-w-0 flex-1 text-sm [&_p]:m-0">{o}</Markdown>
                      {answered && ok ? <CheckCircle2 className="size-5 text-emerald-600" /> : null}
                      {answered && me && !ok ? <XCircle className="size-5 text-red-600" /> : null}
                    </button>
                  );
                })}
              </div>
              {answered && q.solution ? (
                <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/50 p-4 text-sm">
                  <p className={`font-semibold ${p === q.correct_index ? 'text-emerald-700' : 'text-red-700'}`}>{p === q.correct_index ? 'Correct.' : `Not quite. The answer is ${String.fromCharCode(65 + (q.correct_index ?? 0))}.`}</p>
                  <Markdown className="prose-physics mt-1 text-sm">{q.solution}</Markdown>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
