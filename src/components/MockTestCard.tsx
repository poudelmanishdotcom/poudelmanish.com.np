import Link from 'next/link';
import { ArrowRight, Clock, Crown, ListChecks, MinusCircle } from 'lucide-react';
import type { MockTest } from '@/lib/types';
import { courseOf } from '@/data/courses';

export const testCourse = (t: MockTest) => t.course ?? (t.grade === 11 ? 'neb-11' : 'neb-12');

export default function MockTestCard({ t }: { t: MockTest }) {
  return (
    <Link href={`/mock-tests/${t.slug}`} className="card group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
      <div className="flex items-center gap-2">
        <span className="chip">{courseOf(testCourse(t))?.short ?? `Class ${t.grade}`}</span>
        {(t.sections?.length ?? 0) > 1 && <span className="chip">Full paper</span>}
        {t.is_free ? <span className="chip-accent">Free</span> : <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-medium text-white"><Crown className="h-3 w-3" />Premium</span>}
      </div>
      <h3 className="mt-4 text-xl leading-snug font-semibold group-hover:text-brand-700">{t.title}</h3>
      {t.description && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{t.description}</p>}
      <ul className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-5 text-xs text-slate-500">
        <li className="flex items-center gap-1.5"><ListChecks className="h-3.5 w-3.5 text-accent-500" />{t.question_count} questions</li>
        <li className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-accent-500" />{t.duration_minutes} min</li>
        {t.negative_mark > 0 && <li className="flex items-center gap-1.5"><MinusCircle className="h-3.5 w-3.5 text-accent-500" />−{t.negative_mark} per wrong</li>}
      </ul>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">View test <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
    </Link>
  );
}
