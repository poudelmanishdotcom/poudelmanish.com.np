import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, FlaskConical, Lock, PlayCircle, Trophy } from 'lucide-react';
import QuickCheck from '@/components/QuickCheck';
import { ChapterTick, ProgressProvider } from '@/components/courses/ChapterTick';
import { labById } from '@/components/lab/registry';
import { chapterSlug, findChapter } from '@/data/courses';
import { getNotesForChapter, getQuestions, getSolved, getVideosPublic } from '@/lib/content';
import { youtubeId } from '@/lib/format';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ course: string; chapter: string }> }): Promise<Metadata> {
  const p = await params; const f = findChapter(p.course, p.chapter);
  if (!f) return {};
  return { title: `${f.name}: ${f.course.title} Physics`, description: `${f.name} for ${f.course.title} physics: notes, video lessons, MCQs and solved questions.`, alternates: { canonical: `/courses/${p.course}/${p.chapter}` } };
}

export default async function Lesson({ params }: { params: Promise<{ course: string; chapter: string }> }) {
  const p = await params; const f = findChapter(p.course, p.chapter);
  if (!f) notFound();
  const { course, name } = f;
  const [notes, questions, videos, solved] = await Promise.all([getNotesForChapter(name), getQuestions(), getVideosPublic(), getSolved()]);
  const slugs = new Set(notes.map((n) => n.slug));
  const mcqs = questions.filter((q) => q.type === 'MCQ' && q.note_slug && slugs.has(q.note_slug)).slice(0, 8);
  const vids = videos.filter((v) => v.note_slug && slugs.has(v.note_slug));
  const sol = solved.filter((s) => s.note_slug && slugs.has(s.note_slug));
  const labs = [...new Set(notes.map((n) => n.lab).filter(Boolean))].map((id) => labById(id!)).filter(Boolean);
  const all = course.groups.flatMap((g) => g.units.flatMap((u) => u[1]));
  const i = all.indexOf(name), prev = all[i - 1], next = all[i + 1];

  return (
    <ProgressProvider course={course.id}>
      <header className="border-b border-slate-200 bg-surface">
        <div className="container-x py-10 sm:py-14">
          <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-900"><ArrowLeft className="size-4" />{course.title}</Link>
          <p className="mt-5 text-sm font-semibold text-accent-700">{f.group.title ? `${f.group.title} · ` : ''}{f.unit}</p>
          <div className="mt-2 flex items-center gap-4">
            <h1 className="text-3xl font-semibold sm:text-5xl">{name}</h1>
          </div>
          <label className="mt-5 inline-flex items-center gap-2 text-sm text-slate-700"><ChapterTick chapter={name} />Mark this chapter as done</label>
        </div>
      </header>
      <div className="container-x space-y-12 py-10">
        {notes.length === 0 && vids.length === 0 ? (
          <div className="card p-6 text-slate-600">
            <p className="font-semibold text-brand-900">Notes for this chapter are on the way.</p>
            <p className="mt-1">Meanwhile, ask your question and get a reply from the teacher.</p>
            <Link href="/about#ask" className="btn-outline mt-4">Ask a question</Link>
          </div>
        ) : null}

        {notes.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold">Notes</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {notes.map((n) => (
                <Link key={n.slug} href={`/notes/${n.slug}`} className="card group p-5 hover:border-brand-300">
                  <BookOpen className="size-5 text-brand-600" />
                  <p className="mt-3 font-semibold text-brand-900 group-hover:text-brand-600">{n.title}</p>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{n.summary}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {vids.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold">Video lessons</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {vids.map((v) => {
                const id = youtubeId(v.youtube_url);
                return id ? (
                  <div key={v.id} className="card overflow-hidden">
                    <div className="aspect-video bg-slate-900"><iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`} title={v.title} className="size-full" loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen /></div>
                    <p className="p-4 text-sm font-semibold text-brand-900">{v.title}</p>
                  </div>
                ) : (
                  <Link key={v.id} href={`/videos?chapter=${v.note_slug}`} className="card flex items-center gap-3 p-4 hover:border-brand-300">
                    {v.locked ? <Lock className="size-5 text-accent-600" /> : <PlayCircle className="size-5 text-brand-600" />}
                    <span className="text-sm font-semibold text-brand-900">{v.title}{v.locked ? <span className="ml-1 font-normal text-slate-500">(Premium)</span> : null}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {labs.length > 0 && (
          <section className="rounded-2xl border border-accent-200 bg-accent-50 p-6">
            <p className="flex items-center gap-2 font-semibold text-accent-900"><FlaskConical className="size-5" />See it move in the V-Lab</p>
            <div className="mt-3 flex flex-wrap gap-2">{labs.map((l) => <Link key={l!.id} href={`/lab/${l!.id}`} className="btn-accent">{l!.title}</Link>)}</div>
          </section>
        )}

        {mcqs.length > 0 && <QuickCheck questions={mcqs} title="MCQs for this chapter" />}

        {sol.length > 0 && (
          <section className="card flex flex-wrap items-center justify-between gap-4 p-6">
            <p className="flex items-center gap-2 font-semibold text-brand-900"><Trophy className="size-5 text-accent-600" />{sol.length} solved exam question{sol.length > 1 ? 's' : ''} for this chapter</p>
            <Link href={`/old-is-gold?course=${course.id}#${sol[0].id}`} className="btn-outline">Open Old is Gold</Link>
          </section>
        )}

        <nav className="grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2" aria-label="Chapter navigation">
          {prev ? <Link href={`/courses/${course.id}/${chapterSlug(prev)}`} className="card p-5 hover:shadow-lift"><span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><ArrowLeft className="size-3.5" />Previous</span><span className="mt-1 block font-semibold text-brand-900">{prev}</span></Link> : <span />}
          {next ? <Link href={`/courses/${course.id}/${chapterSlug(next)}`} className="card p-5 text-right hover:shadow-lift"><span className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-500">Next<ArrowRight className="size-3.5" /></span><span className="mt-1 block font-semibold text-brand-900">{next}</span></Link> : null}
        </nav>
      </div>
    </ProgressProvider>
  );
}
