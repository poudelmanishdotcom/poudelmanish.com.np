import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { COURSES } from '@/data/courses';
import { getNotes } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Physics Courses: NEB, A Level, CTEVT and Technical',
  description: 'Full physics syllabus for NEB Grade 11 and 12, Cambridge AS & A Level, CTEVT Diploma and Technical stream, with notes, videos and MCQs for each chapter.',
  alternates: { canonical: '/courses' },
};

export default async function CoursesPage() {
  const notes = await getNotes();
  return (
    <>
      <PageHeader eyebrow="Courses" title="Pick your course, follow the syllabus">
        Every chapter in one place: read the note, watch the lesson, try the MCQs and tick it off when you are done.
      </PageHeader>
      <section className="container-x py-10">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {COURSES.map((c) => {
            const chapters = [...new Set(c.groups.flatMap((g) => g.units.flatMap((u) => u[1])))];
            const ready = new Set(notes.filter((n) => n.topics?.some((t) => chapters.includes(t))).flatMap((n) => n.topics ?? []).filter((t) => chapters.includes(t))).size;
            return (
              <Link key={c.id} href={`/courses/${c.id}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-300">
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">{c.short}</span>
                <h2 className="mt-1 text-xl font-semibold">{c.title}</h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">{c.desc}</p>
                <div className="mt-4">
                  <p className="flex justify-between text-xs text-slate-500"><span>Notes ready</span><span className="font-semibold text-brand-950">{ready} of {chapters.length} chapters</span></p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brand-600" style={{ width: `${(ready / chapters.length) * 100}%` }} /></div>
                  <p className="mt-2 text-xs text-slate-500">Exam: {c.format}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open course <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
