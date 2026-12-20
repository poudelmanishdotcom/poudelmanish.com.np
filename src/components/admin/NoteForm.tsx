'use client';

import { useActionState, useState } from 'react';
import { saveNote, type FormState } from '@/lib/actions/admin';
import { slugify } from '@/lib/format';
import { UNITS, type Note } from '@/lib/types';
import FileUpload from './FileUpload';
import FormulasEditor from './FormulasEditor';
import MarkdownEditor from './MarkdownEditor';
import SaveBar from './SaveBar';
import CourseSelect from './CourseSelect';
import { COURSES } from '@/data/courses';
import { LABS } from '@/components/lab/registry';

export default function NoteForm({ note }: { note?: Note }) {
  const [state, action] = useActionState<FormState, FormData>(saveNote, null);
  const [title, setTitle] = useState(note?.title ?? '');
  const [slug, setSlug] = useState(note?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(note));
  const [topics, setTopics] = useState<string[]>(note?.topics ?? []);

  return (
    <form action={action} className="space-y-8">
      {note?.id && <input type="hidden" name="id" value={note.id} />}

      <section className="card space-y-5 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">1. Basic details</h2>
        <div>
          <label htmlFor="title" className="label">Chapter title *</label>
          <input id="title" name="title" required className="input text-base" value={title}
            onChange={(e) => { setTitle(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }}
            placeholder="e.g. Electrons and Photons: Millikan & Photoelectric Effect" />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label htmlFor="nepali_title" className="label">Nepali title (optional)</label>
            <input id="nepali_title" name="nepali_title" className="input" defaultValue={note?.nepali_title ?? ''} />
          </div>
          <div>
            <label htmlFor="slug" className="label">Web address</label>
            <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 text-sm focus-within:border-brand-500">
              <span className="pl-3.5 text-slate-500">/notes/</span>
              <input id="slug" name="slug" className="w-full bg-transparent px-1 py-2.5 focus:outline-none" value={slug}
                onChange={(e) => { setSlug(e.target.value); setSlugTouched(true); }} />
            </div>
            <p className="hint">Filled in automatically from the title.</p>
          </div>
          <div>
            <label htmlFor="unit" className="label">Unit</label>
            <select id="unit" name="unit" className="input" defaultValue={note?.unit ?? 'Modern Physics'}>
              {UNITS.map((u) => <option key={u}>{u}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <CourseSelect value={note?.course} grade={note?.grade} />
            <div>
              <label htmlFor="sort_order" className="label">Order</label>
              <input id="sort_order" name="sort_order" type="number" className="input" defaultValue={note?.sort_order ?? 0} />
            </div>
          </div>
        </div>
        <div>
          <label htmlFor="summary" className="label">Short summary</label>
          <textarea id="summary" name="summary" rows={2} maxLength={1000} className="input" defaultValue={note?.summary ?? ''} placeholder="One or two sentences shown on the chapter card." />
        </div>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">2. Syllabus chapters this note covers</h2>
        <p className="text-sm text-slate-600">Tick every chapter this note is for, in any course. The note then shows up on those chapter pages under <strong>Courses</strong>. <span className="font-medium text-brand-800">{topics.length} ticked.</span></p>
        <div className="space-y-2">
          {COURSES.map((c) => {
            const chs = [...new Set(c.groups.flatMap((g) => g.units.flatMap((u) => u[1])))];
            const n = chs.filter((ch) => topics.includes(ch)).length;
            return (
              <details key={c.id} className="rounded-xl border border-slate-200 p-3" open={n > 0}>
                <summary className="cursor-pointer text-sm font-semibold text-brand-900">{c.title} {n ? <span className="chip ml-1">{n}</span> : null}</summary>
                <div className="mt-3 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {chs.map((ch) => (
                    <label key={ch} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={topics.includes(ch)} onChange={(e) => setTopics((t) => (e.target.checked ? [...t, ch] : t.filter((x) => x !== ch)))} className="h-4 w-4 accent-brand-600" />
                      {ch}
                    </label>
                  ))}
                </div>
              </details>
            );
          })}
        </div>
        {topics.map((t) => <input key={t} type="hidden" name="topics" value={t} />)}
        <div className="max-w-sm">
          <label htmlFor="lab" className="label">V-Lab experiment (optional)</label>
          <select id="lab" name="lab" className="input" defaultValue={note?.lab ?? ''}>
            <option value="">None</option>
            {LABS.map((l) => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select>
          <p className="hint">Adds a “Try it in the V-Lab” button to the note.</p>
        </div>
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">3. Important formulas</h2>
        <FormulasEditor name="formulas" defaultValue={note?.formulas ?? []} />
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">4. Note content</h2>
        <MarkdownEditor name="body" label="Write the note" defaultValue={note?.body ?? '## Key points\n\n- \n\n## Derivation\n\n**Step 1:** \n\n$$\n\n$$\n'} rows={24} />
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">5. PDF (optional)</h2>
        <FileUpload name="pdf_url" label="Attach a PDF version" defaultValue={note?.pdf_url} hint="Students will see a “Download PDF” button on the note." />
      </section>

      <SaveBar status={note?.status} viewHref={note ? `/notes/${note.slug}` : undefined} message={state} />
    </form>
  );
}
