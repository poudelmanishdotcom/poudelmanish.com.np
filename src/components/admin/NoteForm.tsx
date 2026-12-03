'use client';

import { useActionState, useState } from 'react';
import { saveNote, type FormState } from '@/lib/actions/admin';
import { slugify } from '@/lib/format';
import { UNITS, type Note } from '@/lib/types';
import FileUpload from './FileUpload';
import FormulasEditor from './FormulasEditor';
import MarkdownEditor from './MarkdownEditor';
import SaveBar from './SaveBar';

export default function NoteForm({ note }: { note?: Note }) {
  const [state, action] = useActionState<FormState, FormData>(saveNote, null);
  const [title, setTitle] = useState(note?.title ?? '');
  const [slug, setSlug] = useState(note?.slug ?? '');
  const [slugTouched, setSlugTouched] = useState(Boolean(note));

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
            <div>
              <label htmlFor="grade" className="label">Class</label>
              <select id="grade" name="grade" className="input" defaultValue={note?.grade ?? 12}><option value={12}>12</option><option value={11}>11</option></select>
            </div>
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
        <h2 className="font-sans text-base font-semibold text-brand-900">2. Important formulas</h2>
        <FormulasEditor name="formulas" defaultValue={note?.formulas ?? []} />
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">3. Note content</h2>
        <MarkdownEditor name="body" label="Write the note" defaultValue={note?.body ?? '## Key points\n\n- \n\n## Derivation\n\n**Step 1:** \n\n$$\n\n$$\n'} rows={24} />
      </section>

      <section className="card space-y-4 p-5 sm:p-6">
        <h2 className="font-sans text-base font-semibold text-brand-900">4. PDF (optional)</h2>
        <FileUpload name="pdf_url" label="Attach a PDF version" defaultValue={note?.pdf_url} hint="Students will see a “Download PDF” button on the note." />
      </section>

      <SaveBar status={note?.status} viewHref={note ? `/notes/${note.slug}` : undefined} message={state} />
    </form>
  );
}
