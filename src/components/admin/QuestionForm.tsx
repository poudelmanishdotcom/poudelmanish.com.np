'use client';

import { useActionState, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { saveQuestion, type FormState } from '@/lib/actions/admin';
import { QUESTION_TYPES, type Question, type QuestionType } from '@/lib/types';
import MarkdownEditor from './MarkdownEditor';
import SaveBar from './SaveBar';

const DEFAULT_MARKS: Record<QuestionType, number> = { MCQ: 1, Short: 4, Long: 8, Numerical: 4 };

export default function QuestionForm({ q, chapters }: { q?: Question; chapters: { slug: string; title: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveQuestion, null);
  const [type, setType] = useState<QuestionType>(q?.type ?? 'MCQ');
  const [marks, setMarks] = useState(q?.marks ?? 1);
  const [options, setOptions] = useState<string[]>(q?.options?.length ? q.options : ['', '', '', '']);
  const [correct, setCorrect] = useState<number>(q?.correct_index ?? -1);

  return (
    <form action={action} className="space-y-8">
      {q?.id && <input type="hidden" name="id" value={q.id} />}
      <section className="card space-y-5 p-5 sm:p-6">
        <fieldset>
          <legend className="label">Question type</legend>
          <div className="flex flex-wrap gap-2">
            {QUESTION_TYPES.map((t) => (
              <label key={t} className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium ${type === t ? 'border-brand-800 bg-brand-600 text-white' : 'border-slate-200 hover:border-brand-300'}`}>
                <input type="radio" name="type" value={t} checked={type === t} onChange={() => { setType(t); if (!q) setMarks(DEFAULT_MARKS[t]); }} className="sr-only" />
                {t === 'MCQ' ? 'MCQ' : `${t}${t === 'Numerical' ? '' : ' answer'}`}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 md:grid-cols-[1fr_120px_120px_120px]">
          <div>
            <label htmlFor="note_slug" className="label">Chapter</label>
            <select id="note_slug" name="note_slug" className="input" defaultValue={q?.note_slug ?? ''}>
              <option value="">— General —</option>
              {chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="grade" className="label">Class</label>
            <select id="grade" name="grade" className="input" defaultValue={q?.grade ?? 12}><option value={12}>12</option><option value={11}>11</option></select>
          </div>
          <div>
            <label htmlFor="marks" className="label">Marks</label>
            <input id="marks" name="marks" type="number" step="0.5" min="0" className="input" value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
          </div>
          <div>
            <label htmlFor="sort_order" className="label">Order</label>
            <input id="sort_order" name="sort_order" type="number" className="input" defaultValue={q?.sort_order ?? 0} />
          </div>
        </div>
        <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 text-sm">
          <input type="checkbox" name="in_practice" defaultChecked={q?.in_practice ?? true} className="mt-0.5 h-4 w-4 accent-brand-600" />
          <span><span className="font-medium text-slate-800">Show in the public Practice page</span><span className="block text-xs text-slate-500">Untick for questions you only want inside mock tests (students can&apos;t see the answer before the test).</span></span>
        </label>
        <div>
          <label htmlFor="title" className="label">Short title (optional)</label>
          <input id="title" name="title" className="input" defaultValue={q?.title ?? ''} placeholder="e.g. Stopping potential & work function" />
        </div>
        <div>
          <label htmlFor="question" className="label">Question *</label>
          <textarea id="question" name="question" required rows={4} className="input" defaultValue={q?.question ?? ''} placeholder="Write the question. You can use $...$ for formulas." />
        </div>
      </section>

      {type === 'MCQ' && (
        <section className="card space-y-3 p-5 sm:p-6">
          <h2 className="font-sans text-base font-semibold text-brand-900">Options — tick the correct one</h2>
          <input type="hidden" name="options" value={JSON.stringify(options)} />
          <input type="hidden" name="correct_index" value={correct} />
          {options.map((o, i) => (
            <div key={i} className={`flex items-center gap-3 rounded-xl border p-2 pl-3 ${correct === i ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200'}`}>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                <input type="radio" name="_correct" checked={correct === i} onChange={() => setCorrect(i)} className="h-4 w-4 accent-emerald-600" />
                {String.fromCharCode(65 + i)}
              </label>
              <input className="input flex-1 border-0 bg-transparent shadow-none focus:ring-0" value={o} placeholder={`Option ${String.fromCharCode(65 + i)}`}
                onChange={(e) => setOptions((all) => all.map((x, j) => (j === i ? e.target.value : x)))} />
              {options.length > 2 && (
                <button type="button" aria-label="Remove option" className="btn-ghost px-2.5 py-1.5 text-red-700"
                  onClick={() => { setOptions((all) => all.filter((_, j) => j !== i)); setCorrect((c) => (c === i ? -1 : c > i ? c - 1 : c)); }}>
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
          {options.length < 6 && (
            <button type="button" onClick={() => setOptions((o) => [...o, ''])} className="btn-outline"><Plus className="h-4 w-4" />Add option</button>
          )}
        </section>
      )}

      <section className="card p-5 sm:p-6">
        <MarkdownEditor name="solution" rows={12} defaultValue={q?.solution ?? ''}
          label={type === 'MCQ' ? 'Explanation (shown after the student answers)' : 'Model answer / solution'}
          hint={type === 'Numerical' ? 'Tip: write Given, Formula, Steps and the final Answer in bold.' : undefined} />
      </section>

      <SaveBar status={q?.status} message={state} />
    </form>
  );
}
