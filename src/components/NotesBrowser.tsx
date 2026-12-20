'use client';

import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import NoteCard from './NoteCard';
import type { Note } from '@/lib/types';
import { COURSES, itemCourse } from '@/data/courses';

export default function NotesBrowser({ notes }: { notes: Note[] }) {
  const [unit, setUnit] = useState('All');
  const [query, setQuery] = useState('');
  const [course, setCourse] = useState('');
  const courses = COURSES.filter((c) => notes.some((n) => itemCourse(n) === c.id));
  const units = useMemo(() => ['All', ...Array.from(new Set(notes.map((n) => n.unit)))], [notes]);

  const shown = notes.filter((n) => {
    if (unit !== 'All' && n.unit !== unit) return false;
    if (course && itemCourse(n) !== course) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return [n.title, n.summary, n.unit, n.nepali_title ?? '', n.formulas.map((f) => f.name).join(' ')].join(' ').toLowerCase().includes(q);
  });

  return (
    <div>
      <div className="mb-5 flex max-w-full gap-1 overflow-x-auto rounded-full border border-slate-200 bg-white p-1 sm:inline-flex" role="group" aria-label="Course">
        {[{ id: '', short: 'All courses' }, ...courses].map((c) => (
          <button key={c.id} type="button" aria-pressed={course === c.id} onClick={() => setCourse(c.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${course === c.id ? 'bg-accent-500 text-white' : 'text-slate-600 hover:text-brand-700'}`}>
            {c.short} <span className="font-normal opacity-75">({c.id ? notes.filter((n) => itemCourse(n) === c.id).length : notes.length})</span>
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by unit">
          {units.map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => setUnit(u)}
              aria-pressed={unit === u}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                unit === u ? 'border-brand-800 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:text-brand-800'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
        <label className="relative w-full md:w-80">
          <span className="sr-only">Search notes</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search e.g. Bohr, X-ray, Carnot" className="input rounded-full pl-10" />
        </label>
      </div>

      <p className="mt-6 text-sm text-slate-500" aria-live="polite">{shown.length} {shown.length === 1 ? 'chapter' : 'chapters'}</p>
      <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((n) => <NoteCard key={n.slug} note={n} />)}
      </div>
      {shown.length === 0 && (
        <div className="card mt-4 p-10 text-center text-slate-600">No chapter matches “{query}”. Try another word.</div>
      )}
    </div>
  );
}
