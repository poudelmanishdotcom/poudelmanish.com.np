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
            const chapters = c.groups.flatMap((g) => g.units.flatMap((u) => u[1]));
            const ready = new Set(notes.filter((n) => n.topics?.some((t) => chapters.includes(t))).flatMap((n) => n.topics ?? []).filter((t) => chapters.includes(t))).size;
            return (
              <Link key={c.id} href={`/courses/${c.id}`} className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand-300">
                <span className="font-display text-4xl font-semibold text-brand-700">{c.big}</span>
                <h2 className="mt-3 text-xl font-semibold">{c.title}</h2>
                <p className="mt-2 flex-1 text-sm text-slate-600">{c.desc}</p>
                <p className="mt-4 text-xs text-slate-500">{chapters.length} chapters · {ready} with notes · {c.format}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Open course <ArrowRight className="size-4 transition group-hover:translate-x-0.5" /></span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
