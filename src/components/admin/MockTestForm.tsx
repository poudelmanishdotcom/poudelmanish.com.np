'use client';

import { useActionState, useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Search, Trash2, X } from 'lucide-react';
import { saveMockTest, type FormState } from '@/lib/actions/admin';
import { slugify } from '@/lib/format';
import type { MockSection, MockTest } from '@/lib/types';
import { COURSES, itemCourse } from '@/data/courses';
import AccessRadio from './AccessRadio';
import CourseSelect from './CourseSelect';
import SaveBar from './SaveBar';

export type PickQuestion = { id: number; question: string; marks: number; type: string; note_slug: string | null; grade: number | null; course: string | null; in_practice: boolean | null };
export type Picked = { id: number; section: number };

export default function MockTestForm({ test, questions, selected: initial, chapters }: {
  test?: MockTest;
  questions: PickQuestion[];
  selected: Picked[];
  chapters: { slug: string; title: string }[];
}) {
  const [state, action] = useActionState<FormState, FormData>(saveMockTest, null);
  const [title, setTitle] = useState(test?.title ?? '');
  const [slug, setSlug] = useState(test?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(test));
  const [sections, setSections] = useState<MockSection[]>(test?.sections?.length ? test.sections : [{ name: 'Questions' }]);
  const [selected, setSelected] = useState<Picked[]>(initial);
  const [target, setTarget] = useState(0);
  const [q, setQ] = useState('');
  const [chapter, setChapter] = useState('');
  const [course, setCourse] = useState(itemCourse({ course: test?.course, grade: test?.grade }));
  const [type, setType] = useState('');

  const byId = useMemo(() => new Map(questions.map((x) => [x.id, x])), [questions]);
  const ids = new Set(selected.map((s) => s.id));
  const available = questions.filter((x) => !ids.has(x.id)
    && (!chapter || x.note_slug === chapter) && (!type || (type === 'MCQ' ? x.type === 'MCQ' : x.type !== 'MCQ'))
    && (!course || itemCourse(x) === course)
    && (!q || x.question.toLowerCase().includes(q.toLowerCase())));
  const sec = Math.min(target, sections.length - 1);
  const add = (list: PickQuestion[]) => setSelected((s) => [...s, ...list.map((x) => ({ id: x.id, section: sec }))]);
  const move = (id: number, d: number) => setSelected((s) => {
    const n = [...s]; const i = n.findIndex((x) => x.id === id); let j = i + d;
    while (j >= 0 && j < n.length && n[j].section !== n[i].section) j += d;
    if (j < 0 || j >= n.length) return s; [n[i], n[j]] = [n[j], n[i]]; return n;
  });
  const setSec = (i: number, patch: Partial<MockSection>) => setSections((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const removeSec = (i: number) => {
    setSections((s) => s.filter((_, k) => k !== i));
    setSelected((s) => s.filter((x) => x.section !== i).map((x) => ({ ...x, section: x.section > i ? x.section - 1 : x.section })));
    setTarget(0);
  };
  const marksIn = (i: number) => {
    const ms = selected.filter((x) => x.section === i).map((x) => Number(byId.get(x.id)?.marks ?? 0)).sort((a, b) => b - a);
    const p = sections[i]?.pick; return (p ? ms.slice(0, p) : ms).reduce((a, b) => a + b, 0);
  };
  const total = sections.reduce((a, _, i) => a + marksIn(i), 0);

  return (
    <form action={action} className="space-y-6">
      {test?.id && <input type="hidden" name="id" value={test.id} />}
      <input type="hidden" name="question_ids" value={JSON.stringify(selected)} />
      <input type="hidden" name="sections" value={JSON.stringify(sections.length === 1 && sections[0].name === 'Questions' && !sections[0].pick ? [] : sections)} />
      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">1. Test details</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="m-title" className="label">Title *</label>
            <input id="m-title" name="title" required className="input" value={title}
              onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} placeholder="e.g. NEB Grade 12 model question 2083" />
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
          <CourseSelect id="m-course" value={test?.course} grade={test?.grade} onChange={setCourse} />
          <div>
            <label htmlFor="m-dur" className="label">Time (minutes)</label>
            <input id="m-dur" name="duration_minutes" type="number" min={1} max={600} className="input" defaultValue={test?.duration_minutes ?? 30} />
          </div>
          <div>
            <label htmlFor="m-neg" className="label">Negative marking (MCQs)</label>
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

      <section className="card space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-sans text-base font-semibold text-brand-900">2. Groups <span className="font-normal text-slate-500">(like Group A, B, C on the exam paper)</span></h2>
          <span className="chip">{total} marks in all</span>
        </div>
        <p className="text-sm text-slate-600">A quick MCQ test needs only one group. For a full paper, add a group for each part. Use “Attempt any” when students choose some questions, e.g. any 4 of 5.</p>
        <ul className="space-y-2">
          {sections.map((s, i) => (
            <li key={i} className="grid gap-2 rounded-xl border border-slate-200 p-3 sm:grid-cols-[1fr_1.6fr_8rem_auto] sm:items-end">
              <label><span className="label">Group name</span><input className="input" value={s.name} onChange={(e) => setSec(i, { name: e.target.value })} /></label>
              <label><span className="label">Note under the name</span><input className="input" value={s.sub ?? ''} onChange={(e) => setSec(i, { sub: e.target.value })} placeholder="e.g. Short answer, 8 × 5 = 40" /></label>
              <label><span className="label">Attempt any</span><input type="number" min={0} className="input" value={s.pick ?? ''} onChange={(e) => setSec(i, { pick: Number(e.target.value) || undefined })} placeholder="All" /></label>
              <button type="button" disabled={sections.length === 1} onClick={() => removeSec(i)} className="btn-danger py-2" aria-label={`Remove ${s.name}`}><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setSections((s) => [...s, { name: `Group ${String.fromCharCode(65 + s.length)}` }])} className="btn-outline"><Plus className="h-4 w-4" />Add a group</button>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">3. Questions</h2>
        <p className="mt-1 text-sm text-slate-600">MCQs are marked automatically. Short, long and numerical questions get an answer box, and you mark them in <strong>Mark answers</strong>.</p>
        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 font-sans text-sm font-semibold text-slate-800">In this test ({selected.length})</h3>
            <div className="max-h-[34rem] space-y-3 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2">
              {sections.map((s, si) => {
                const list = selected.filter((x) => x.section === si);
                return (
                  <div key={si}>
                    <p className="flex items-center justify-between px-1 py-1 text-xs font-semibold tracking-wider text-slate-500 uppercase"><span>{s.name}{s.pick ? ` · any ${s.pick}` : ''}</span><span>{marksIn(si)} marks</span></p>
                    <ol className="space-y-2">
                      {list.map((p) => {
                        const x = byId.get(p.id); if (!x) return null;
                        return (
                          <li key={p.id} className="flex items-start gap-2 rounded-lg bg-white p-2.5 text-sm shadow-sm">
                            <span className="chip shrink-0">{x.type === 'MCQ' ? 'MCQ' : `${x.marks}m`}</span>
                            <span className="line-clamp-2 min-w-0 flex-1">{x.question}</span>
                            {sections.length > 1 && (
                              <select aria-label="Group" value={si} onChange={(e) => setSelected((all) => all.map((y) => (y.id === p.id ? { ...y, section: Number(e.target.value) } : y)))} className="rounded border border-slate-200 text-xs">
                                {sections.map((t, k) => <option key={k} value={k}>{t.name}</option>)}
                              </select>
                            )}
                            <button type="button" onClick={() => move(p.id, -1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                            <button type="button" onClick={() => move(p.id, 1)} className="rounded p-1 hover:bg-slate-100" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                            <button type="button" onClick={() => setSelected((all) => all.filter((v) => v.id !== p.id))} className="rounded p-1 text-red-600 hover:bg-red-50" aria-label="Remove"><X className="h-4 w-4" /></button>
                          </li>
                        );
                      })}
                      {!list.length && <li className="p-3 text-center text-xs text-slate-500">Empty</li>}
                    </ol>
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-slate-800">Question bank ({available.length})</h3>
              <span className="flex items-center gap-2 text-sm">
                {sections.length > 1 && <>Add to <select aria-label="Add to group" value={sec} onChange={(e) => setTarget(Number(e.target.value))} className="input w-auto py-1">{sections.map((t, k) => <option key={k} value={k}>{t.name}</option>)}</select></>}
                {available.length > 0 && <button type="button" onClick={() => add(available)} className="font-semibold text-brand-700 hover:underline">Add all shown</button>}
              </span>
            </div>
            <div className="mb-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <label className="relative col-span-2">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <span className="sr-only">Search questions</span>
                <input value={q} onChange={(e) => setQ(e.target.value)} className="input pl-9" placeholder="Search…" />
              </label>
              <select aria-label="Type" value={type} onChange={(e) => setType(e.target.value)} className="input"><option value="">All types</option><option value="MCQ">MCQ</option><option value="W">Written</option></select>
              <select aria-label="Course" value={course} onChange={(e) => setCourse(e.target.value)} className="input"><option value="">All courses</option>{COURSES.map((c) => <option key={c.id} value={c.id}>{c.short}</option>)}</select>
              <select aria-label="Chapter" value={chapter} onChange={(e) => setChapter(e.target.value)} className="input col-span-2 sm:col-span-4">
                <option value="">All chapters</option>
                {chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title.split(':')[0]}</option>)}
              </select>
            </div>
            <ul className="max-h-[25rem] space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {available.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => add([x])} className="flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-sm hover:bg-brand-50">
                    <Plus className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                    <span className="chip shrink-0">{x.type === 'MCQ' ? 'MCQ' : `${x.type} · ${x.marks}m`}</span>
                    <span className="line-clamp-2 min-w-0 flex-1">{x.question}</span>
                    {x.in_practice === false && <span className="chip-accent shrink-0">test only</span>}
                  </button>
                </li>
              ))}
              {!available.length && <li className="p-6 text-center text-sm text-slate-500">Nothing to add. Create questions in <strong>Questions</strong>.</li>}
            </ul>
          </div>
        </div>
      </section>
      <SaveBar status={test?.status} viewHref={test ? `/mock-tests/${test.slug}` : undefined} message={state} />
    </form>
  );
}
