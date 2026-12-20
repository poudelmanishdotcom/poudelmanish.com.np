'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, PenLine, PlayCircle, Type } from 'lucide-react';
import Tex from './Tex';
import Markdown from './Markdown';
import type { Solved } from '@/lib/types';
import { COURSES } from '@/data/courses';
import { youtubeId } from '@/lib/format';

function Item({ s, open: startOpen }: { s: Solved; open: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [view, setView] = useState<'text' | 'hand' | 'video'>('text');
  const yt = youtubeId(s.youtube_url);
  const views = [['text', 'Worked steps', Type], ...(s.image_url ? [['hand', 'Handwritten', PenLine]] : []), ...(yt ? [['video', 'Video', PlayCircle]] : [])] as [typeof view, string, typeof Type][];
  return (
    <li id={String(s.id)} className="card scroll-mt-24 overflow-hidden">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start gap-4 p-5 text-left sm:p-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2 text-xs"><span className="chip">{s.year}</span><span className="chip-accent">{s.marks} marks</span><span className="text-slate-500">· {s.label}</span></div>
          <Markdown className="prose-physics mt-3 text-[0.97rem]">{s.question}</Markdown>
        </div>
        <ChevronDown className={`mt-1 size-5 shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-slate-100 bg-surface p-5 sm:p-6">
          {views.length > 1 && (
            <div className="mb-5 flex flex-wrap gap-2" role="tablist">
              {views.map(([k, label, Icon]) => (
                <button key={k} type="button" role="tab" aria-selected={view === k} onClick={() => setView(k)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-sm font-medium ${view === k ? 'border-brand-700 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700'}`}>
                  <Icon className="size-4" />{label}
                </button>
              ))}
            </div>
          )}
          {view === 'text' && (
            <ol className="space-y-4">
              {s.steps.map(([h, e, l], i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-600 text-sm font-semibold text-white">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-brand-900">{h}</p>
                    {e ? <p className="mt-0.5 text-sm text-slate-600">{e}</p> : null}
                    {l ? <div className="mt-2 overflow-x-auto rounded-xl border border-brand-100 bg-white px-4 py-2"><Tex block>{l}</Tex></div> : null}
                  </div>
                </li>
              ))}
            </ol>
          )}
          {view === 'hand' && s.image_url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={s.image_url} alt={`Handwritten solution: ${s.label}`} className="w-full rounded-xl border border-slate-200 bg-white" loading="lazy" /> : null}
          {view === 'video' && yt ? <div className="aspect-video overflow-hidden rounded-xl bg-slate-900"><iframe src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0&modestbranding=1`} title={s.label} className="size-full" allow="encrypted-media; picture-in-picture" allowFullScreen /></div> : null}
          {s.answer ? <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"><span className="font-semibold">Answer: </span>{s.answer}</p> : null}
        </div>
      )}
    </li>
  );
}

export default function OldIsGold({ items }: { items: Solved[] }) {
  const courses = COURSES.filter((c) => items.some((s) => s.course === c.id));
  const [course, setCourse] = useState('');
  const [hash, setHash] = useState('');
  useEffect(() => {
    const q = new URLSearchParams(location.search).get('course');
    if (q) setCourse(q);
    setHash(location.hash.slice(1));
  }, []);
  const shown = items.filter((s) => !course || s.course === course);
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Course">
        {[{ id: '', title: 'All courses' }, ...courses].map((c) => (
          <button key={c.id} type="button" aria-pressed={course === c.id} onClick={() => setCourse(c.id)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${course === c.id ? 'border-brand-800 bg-brand-600 text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200'}`}>{c.title}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="card mt-6 p-6 text-slate-600">Solved questions for this course are coming soon.</p> : (
        <ol className="mt-6 space-y-4">{shown.map((s) => <Item key={`${s.id}-${hash}`} s={s} open={hash === String(s.id)} />)}</ol>
      )}
    </div>
  );
}
