import Link from 'next/link';
import { ArrowUpRight, FileText, Sigma } from 'lucide-react';
import type { Note } from '@/lib/types';
import { readingMinutes } from '@/lib/format';

export default function NoteCard({ note, index }: { note: Note; index?: number }) {
  return (
    <Link
      href={`/notes/${note.slug}`}
      className="card group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="chip">{note.unit}</span>
        {typeof index === 'number' && (
          <span className="font-display text-sm font-semibold text-accent-500">{String(index + 1).padStart(2, '0')}</span>
        )}
      </div>
      <h3 className="mt-4 text-xl leading-snug font-semibold group-hover:text-brand-700">{note.title}</h3>
      {note.nepali_title ? <p className="mt-1 text-sm text-slate-500">{note.nepali_title}</p> : null}
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-600">{note.summary}</p>
      <div className="mt-auto flex items-center justify-between pt-6 text-xs text-slate-500">
        <span className="flex items-center gap-4">
          <span className="flex items-center gap-1.5"><Sigma className="h-3.5 w-3.5 text-accent-600" />{note.formulas.length} formulas</span>
          <span className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5 text-accent-600" />{readingMinutes(note.body)} min read</span>
        </span>
        <ArrowUpRight className="h-4 w-4 text-brand-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-700" />
      </div>
    </Link>
  );
}
