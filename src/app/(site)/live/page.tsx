import type { Metadata } from 'next';
import Link from 'next/link';
import PageHeader from '@/components/PageHeader';
import NextClass from '@/components/live/NextClass';
import { getLiveClasses } from '@/lib/content';
import { DAYS, time12 } from '@/lib/live';
import { COURSES, courseOf } from '@/data/courses';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Live Physics Classes: Weekly Timetable',
  description: 'Weekly live online physics classes for NEB Grade 11 and 12, AS & A Level, CTEVT and Technical students. Times are in Nepal time.',
  alternates: { canonical: '/live' },
};

const TONE: Record<string, string> = {
  'neb-11': 'border-brand-200 bg-brand-50 text-brand-900', 'neb-12': 'border-sky-200 bg-sky-50 text-sky-900',
  'a-level': 'border-violet-200 bg-violet-50 text-violet-900', ctevt: 'border-accent-200 bg-accent-50 text-accent-900', technical: 'border-emerald-200 bg-emerald-50 text-emerald-900',
};

export default async function LivePage() {
  const classes = await getLiveClasses();
  const days = [0, 1, 2, 3, 4, 5, 6].filter((d) => classes.some((c) => c.day === d));
  return (
    <>
      <PageHeader eyebrow="Live classes" title="Learn live, ask questions as we go">
        Join from your phone or laptop. All times are Nepal time. Log in to get the class link.
      </PageHeader>
      <section className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-2 text-xs">
            {COURSES.map((c) => <span key={c.id} className={`rounded-full border px-3 py-1 font-semibold ${TONE[c.id]}`}>{c.title}</span>)}
          </div>
          {classes.length === 0 ? <p className="card mt-6 p-6 text-slate-600">The timetable will appear here soon.</p> : (
            <div className="mt-6 space-y-4">
              {days.map((d) => (
                <div key={d} className="card grid gap-3 p-4 sm:grid-cols-[130px_minmax(0,1fr)] sm:p-5">
                  <p className="font-display text-lg font-semibold text-brand-900">{DAYS[d]}</p>
                  <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {classes.filter((c) => c.day === d).map((c) => (
                      <li key={c.id} className={`rounded-xl border px-4 py-3 ${TONE[c.course] ?? 'border-slate-200'}`}>
                        <p className="font-mono text-sm font-semibold">{time12(c.start_time)} · {c.minutes} min</p>
                        <p className="mt-1 font-semibold">{c.topic}</p>
                        <p className="text-xs opacity-80">{courseOf(c.course)?.title ?? c.course}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <NextClass at={new Date().toISOString()} classes={classes} />
          <div className="card p-5 text-sm text-slate-600">
            <p className="font-semibold text-brand-900">Want a seat in a regular batch?</p>
            <p className="mt-1">See class fees, or book a one-to-one session at a time that suits you.</p>
            <Link href="/classes" className="btn-outline mt-4 w-full">Classes and prices</Link>
          </div>
        </aside>
      </section>
    </>
  );
}
