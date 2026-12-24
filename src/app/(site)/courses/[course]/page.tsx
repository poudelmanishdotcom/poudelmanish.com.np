import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, ClipboardList } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import MarksBars from '@/components/courses/MarksBars';
import NextClass from '@/components/live/NextClass';
import { ChapterTick, ProgressBar, ProgressProvider } from '@/components/courses/ChapterTick';
import { COURSES, chapterSlug, courseOf } from '@/data/courses';
import { getLiveClasses, getMockTests, getNotes } from '@/lib/content';

export const revalidate = 300;
export function generateStaticParams() { return COURSES.map((c) => ({ course: c.id })); }

export async function generateMetadata({ params }: { params: Promise<{ course: string }> }): Promise<Metadata> {
  const c = courseOf((await params).course);
  if (!c) return {};
  return { title: `${c.title} Physics: Syllabus, Notes and MCQs`, description: `${c.title} physics: ${c.desc}. Chapter-wise notes, videos and MCQs.`, alternates: { canonical: `/courses/${c.id}` } };
}

export default async function CoursePage({ params }: { params: Promise<{ course: string }> }) {
  const c = courseOf((await params).course);
  if (!c) notFound();
  const [notes, classes, tests] = await Promise.all([getNotes(), getLiveClasses(), getMockTests()]);
  const covered = new Set(notes.flatMap((n) => n.topics ?? []));
  const total = new Set(c.groups.flatMap((g) => g.units.flatMap((u) => u[1]))).size;
  const ready = [...new Set(c.groups.flatMap((g) => g.units.flatMap((u) => u[1])))].filter((ch) => covered.has(ch)).length;
  const myTests = tests.filter((t) => (t.course ?? (t.grade === 11 ? 'neb-11' : 'neb-12')) === c.id);

  return (
    <ProgressProvider course={c.id}>
      <PageHeader eyebrow={`Course · ${c.format}`} title={c.title}>{c.desc}.</PageHeader>
      <section className="container-x grid gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-8">
          {c.groups.map((g, gi) => (
            <div key={gi}>
              {g.title ? <h2 className="text-2xl font-semibold">{g.title}{g.sub ? <span className="ml-2 text-base font-normal text-slate-500">{g.sub}</span> : null}</h2> : null}
              <div className="mt-4 space-y-4">
                {g.units.map(([unit, chapters]) => (
                  <div key={unit} className="card overflow-hidden">
                    <p className="border-b border-slate-100 bg-surface px-5 py-3 text-sm font-semibold tracking-wide text-brand-900">{unit}</p>
                    <ul className="divide-y divide-slate-100">
                      {chapters.map((ch) => (
                        <li key={ch} className="flex items-center gap-3 px-5 py-3">
                          <ChapterTick chapter={ch} />
                          <Link href={`/courses/${c.id}/${chapterSlug(ch)}`} className="group flex min-w-0 flex-1 items-center justify-between gap-3">
                            <span className="truncate font-medium text-slate-800 group-hover:text-brand-700">{ch}</span>
                            <span className="flex shrink-0 items-center gap-2">
                              {covered.has(ch) ? <span className="chip">Notes</span> : <span className="text-xs text-slate-400">Coming soon</span>}
                              <ChevronRight className="size-4 text-slate-400" />
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <div className="card space-y-5 p-5">
            <div>
              <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">Notes ready</span><span className="font-semibold text-brand-950">{ready} / {total} chapters</span></div>
              <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${(ready / total) * 100}%` }} /></div>
              <p className="hint">Chapters without notes say “Coming soon”. New notes are added regularly.</p>
            </div>
            <ProgressBar total={total} />
          </div>
          <NextClass at={new Date().toISOString()} classes={classes} course={c.id} compact />
          <div className="card p-5"><MarksBars paper={c.paper} title={`Exam format · ${c.format}`} /></div>
          {myTests.length > 0 && (
            <div className="card p-5">
              <p className="text-sm font-semibold text-brand-900">Mock tests for this course</p>
              <ul className="mt-3 space-y-2">
                {myTests.map((t) => <li key={t.slug}><Link href={`/mock-tests/${t.slug}`} className="flex items-center gap-2 text-sm text-brand-700 hover:text-brand-900"><ClipboardList className="size-4" />{t.title}</Link></li>)}
              </ul>
            </div>
          )}
        </aside>
      </section>
    </ProgressProvider>
  );
}
