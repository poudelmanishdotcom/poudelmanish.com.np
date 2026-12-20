'use client';

import { useActionState, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { saveSolved, type FormState } from '@/lib/actions/admin';
import type { Solved, SolvedStep } from '@/lib/types';
import Tex from '../Tex';
import CourseSelect from './CourseSelect';
import FileUpload from './FileUpload';
import MarkdownEditor from './MarkdownEditor';
import SaveBar from './SaveBar';

export default function SolvedForm({ s, notes }: { s?: Solved; notes: { slug: string; title: string }[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveSolved, null);
  const [steps, setSteps] = useState<SolvedStep[]>(s?.steps?.length ? s.steps : [['', '', '']]);
  const set = (i: number, k: 0 | 1 | 2, v: string) => setSteps((all) => all.map((x, j) => (j === i ? (x.map((y, m) => (m === k ? v : y)) as SolvedStep) : x)));
  const move = (i: number, d: number) => setSteps((all) => { const n = [...all]; const j = i + d; if (j < 0 || j >= n.length) return all; [n[i], n[j]] = [n[j], n[i]]; return n; });
  return (
    <form action={action} className="space-y-6">
      {s?.id && <input type="hidden" name="id" value={s.id} />}
      <input type="hidden" name="steps" value={JSON.stringify(steps)} />
      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">1. The question</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <CourseSelect id="s-course" value={s?.course} />
          <div><label htmlFor="s-year" className="label">Exam / year</label><input id="s-year" name="year" className="input" defaultValue={s?.year} placeholder="e.g. NEB 2079" /></div>
          <div><label htmlFor="s-label" className="label">Short title</label><input id="s-label" name="label" className="input" defaultValue={s?.label} placeholder="e.g. Momentum" /></div>
          <div><label htmlFor="s-marks" className="label">Marks</label><input id="s-marks" name="marks" type="number" min={0} step="0.5" className="input" defaultValue={s?.marks ?? 5} /></div>
        </div>
        <MarkdownEditor name="question" label="Question" defaultValue={s?.question ?? ''} rows={5} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-note" className="label">Chapter note (optional)</label>
            <select id="s-note" name="note_slug" className="input" defaultValue={s?.note_slug ?? ''}>
              <option value="">— None —</option>
              {notes.map((n) => <option key={n.slug} value={n.slug}>{n.title}</option>)}
            </select>
            <p className="hint">It then shows on that chapter’s lesson page.</p>
          </div>
          <div><label htmlFor="s-sort" className="label">Order</label><input id="s-sort" name="sort_order" type="number" className="input" defaultValue={s?.sort_order ?? 0} /></div>
        </div>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">2. Worked steps</h2>
        <p className="text-sm text-slate-600">Each step has a heading, a line of explanation and an optional equation in LaTeX, e.g. <code>v = u + at</code>.</p>
        <ol className="space-y-3">
          {steps.map((st, i) => (
            <li key={i} className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-brand-700">Step {i + 1}</span>
                <span className="flex gap-1">
                  <button type="button" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setSteps((a) => a.filter((_, j) => j !== i))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Remove step"><Trash2 className="h-4 w-4" /></button>
                </span>
              </div>
              <div className="mt-2 grid gap-3 lg:grid-cols-2">
                <label><span className="label">Heading</span><input className="input" value={st[0]} onChange={(e) => set(i, 0, e.target.value)} placeholder="e.g. Use conservation of momentum" /></label>
                <label><span className="label">Explanation</span><input className="input" value={st[1]} onChange={(e) => set(i, 1, e.target.value)} /></label>
                <label className="lg:col-span-2"><span className="label">Equation (LaTeX)</span><input className="input font-mono" value={st[2]} onChange={(e) => set(i, 2, e.target.value)} /></label>
              </div>
              {st[2] ? <div className="mt-2 overflow-x-auto rounded-lg bg-brand-50/50 px-3 py-2"><Tex block>{st[2]}</Tex></div> : null}
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => setSteps((a) => [...a, ['', '', '']])} className="btn-outline"><Plus className="h-4 w-4" />Add a step</button>
        <div><label htmlFor="s-ans" className="label">Final answer</label><input id="s-ans" name="answer" className="input" defaultValue={s?.answer} placeholder="e.g. 4 m/s, and 99% of the kinetic energy is lost." /></div>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">3. Handwritten copy and video (optional)</h2>
        <FileUpload name="image_url" label="Photo of your handwritten solution" defaultValue={s?.image_url} accept="image/*" folder="solved" image hint="Students can switch between typed steps and your handwriting." />
        <div><label htmlFor="s-yt" className="label">YouTube link</label><input id="s-yt" name="youtube_url" className="input" defaultValue={s?.youtube_url} placeholder="https://youtu.be/…" /></div>
      </section>
      <SaveBar status={s?.status} viewHref={s ? `/old-is-gold#${s.id}` : undefined} message={state} />
    </form>
  );
}
