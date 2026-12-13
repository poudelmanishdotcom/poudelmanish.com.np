'use client';

import { useActionState, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, X } from 'lucide-react';
import { saveMockTest, type FormState } from '@/lib/actions/admin';
import { slugify } from '@/lib/format';
import type { MockTest } from '@/lib/types';
import AccessRadio from './AccessRadio';
import SaveBar from './SaveBar';

export type PickQuestion = { id: number; question: string; marks: number; note_slug: string | null; grade: number | null; in_practice: boolean | null };

export default function MockTestForm({ test, questions, selected: initial, chapters }: {
  test?: MockTest;
  questions: PickQuestion[];
  selected: number[];
  chapters: { slug: string; title: string }[];
}) {
  const [state, action] = useActionState<FormState, FormData>(saveMockTest, null);
  const [title, setTitle] = useState(test?.title ?? '');
  const [slug, setSlug] = useState(test?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(test));
  const [selected, setSelected] = useState<number[]>(initial);
  const [q, setQ] = useState('');
  const [chapter, setChapter] = useState('');

  const byId = useMemo(() => new Map(questions.map((x) => [x.id, x])), [questions]);
  const available = questions.filter((x) => !selected.includes(x.id)
    && (!chapter || x.note_slug === chapter)
    && (!q || x.question.toLowerCase().includes(q.toLowerCase())));
  const total = selected.reduce((s, id) => s + Number(byId.get(id)?.marks ?? 0), 0);
  const move = (i: number, d: number) => setSelected((s) => { const n = [...s]; const j = i + d; if (j < 0 || j >= n.length) return s; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <form action={action} className="space-y-6">
      {test?.id && <input type="hidden" name="id" value={test.id} />}
      <input type="hidden" name="question_ids" value={JSON.stringify(selected)} />
      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">1. Test details</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="m-title" className="label">Title *</label>
            <input id="m-title" name="title" required className="input" value={title}
              onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} placeholder="e.g. Modern Physics — Full Chapter Test" />
          </div>
          <div>
            <label htmlFor="m-slug" className="label">Web address</label>
            <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 text-sm focus-within:border-brand-500">
              <span className="pl-3.5 text-slate-500">/mock-tests/</span>
              <input id="m-slug" name="slug" className="w-full bg-transparent px-1 py-2.5 focus:outline-none" value={slug} onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="m-desc" className="label">Instructions / description</label>
          <textarea id="m-desc" name="description" rows={2} className="input" defaultValue={test?.description} />
        </div>
        <div className="grid gap-5 sm:grid-cols-4">
          <div>
            <label htmlFor="m-grade" className="label">Class</label>
            <select id="m-grade" name="grade" className="input" defaultValue={test?.grade ?? 12}><option value={11}>Class 11</option><option value={12}>Class 12</option></select>
          </div>
          <div>
            <label htmlFor="m-dur" className="label">Time (minutes)</label>
            <input id="m-dur" name="duration_minutes" type="number" min={1} max={600} className="input" defaultValue={test?.duration_minutes ?? 30} />
          </div>
          <div>
            <label htmlFor="m-neg" className="label">Negative marking</label>
            <select id="m-neg" name="negative_mark" className="input" defaultValue={String(test?.negative_mark ?? 0)}>
              <option value="0">None</option><option value="0.25">−25% of marks</option><option value="0.5">−50% of marks</option><option value="1">−100% of marks</option>
            </select>
          </div>
          <div>
            <label htmlFor="m-sort" className="label">Order</label>
            <input id="m-sort" name="sort_order" type="number" className="input" defaultValue={test?.sort_order ?? 0} />
          </div>
        </div>
        <AccessRadio free={test?.is_free ?? true} />
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">2. Questions</h2>
        <p className="mt-1 text-sm text-slate-600">Only MCQs can go in a test. Tip: in <strong>Questions</strong>, untick “Show in the public Practice page” for questions you want to keep secret for tests.</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-sans text-sm font-semibold text-slate-800">In this test ({selected.length})</h3>
              <span className="chip">{total} marks</span>
            </div>
            <ol className="max-h-[28rem] space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">
              {selected.map((id, i) => {
                const x = byId.get(id);
                if (!x) return null;
                return (
                  <li key={id} className="flex items-start gap-2 rounded-lg bg-white p-2.5 text-sm shadow-sm">
                    <span className="mt-0.5 w-6 shrink-0 text-right font-semibold text-brand-700">{i + 1}.</span>
                    <span className="line-clamp-2 min-w-0 flex-1">{x.question}</span>
                    <button type="button" onClick={() => move(i, -1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" onClick={() => move(i, 1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                    <button type="button" onClick={() => setSelected((s) => s.filter((v) => v !== id))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Remove"><X className="h-4 w-4" /></button>
                  </li>
                );
              })}
              {!selected.length && <li className="p-6 text-center text-sm text-slate-500">No questions yet. Add some from the right.</li>}
            </ol>
          </div>
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-slate-800">Question bank ({available.length})</h3>
              {available.length > 0 && <button type="button" onClick={() => setSelected((s) => [...s, ...available.map((x) => x.id)])} className="text-sm font-semibold text-brand-700 hover:underline">Add all shown</button>}
            </div>
            <div className="mb-2 flex gap-2">
              <label className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <span className="sr-only">Search questions</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-9" placeholder="Search…" />
              </label>
              <select aria-label="Chapter" value={chapter} onChange={(e) => setChapter(e.target.value)} className="input w-40">
                <option value="">All chapters</option>
                {chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title.split(':')[0]}</option>)}
              </select>
            </div>
            <ul className="max-h-[25rem] space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {available.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => setSelected((s) => [...s, x.id])} className="flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-sm hover:bg-brand-50">
                    <Plus className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span className="line-clamp-2 min-w-0 flex-1">{x.question}</span>
                    {x.in_practice === false && <span className="chip-accent shrink-0">test only</span>}
                  </button>
                </li>
              ))}
              {!available.length && <li className="p-6 text-center text-sm text-slate-500">Nothing to add. Create MCQs in <strong>Questions</strong>.</li>}
            </ul>
          </div>
        </div>
      </section>
      <SaveBar status={test?.status} viewHref={test ? `/mock-tests/${test.slug}` : undefined} message={state} />
    </form>
  );
}
