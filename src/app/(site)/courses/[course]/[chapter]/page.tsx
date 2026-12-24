import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, ChevronRight, FlaskConical, ListChecks, Lock, PlayCircle, Trophy } from 'lucide-react';
import QuickCheck from '@/components/QuickCheck';
import { ChapterTick, ProgressProvider } from '@/components/courses/ChapterTick';
import { labById } from '@/components/lab/registry';
import { chapterSlug, findChapter, type Course } from '@/data/courses';
import { getNotes, getNotesForChapter, getQuestions, getSolved, getVideosPublic } from '@/lib/content';
import { readingMinutes, youtubeId } from '@/lib/format';

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ course: string; chapter: string }> }): Promise<Metadata> {
  const p = await params; const f = findChapter(p.course, p.chapter);
  if (!f) return {};
  return { title: `${f.name}: ${f.course.title} Physics`, description: `${f.name} for ${f.course.title} physics: notes, video lessons, MCQs and solved questions.`, alternates: { canonical: `/courses/${p.course}/${p.chapter}` } };
}

/** Course chapters, grouped by unit, with done-ticks. The current chapter is highlighted. */
function ChapterNav({ course, current, covered }: { course: Course; current: string; covered: Set<string> }) {
  let n = 0;
  return (
    <nav aria-label={`${course.title} chapters`} className="space-y-5 text-sm">
      {course.groups.map((g, gi) => (
        <div key={gi} className="space-y-4">
          {g.title ? <p className="text-xs font-semibold tracking-wider text-brand-700 uppercase">{g.title}</p> : null}
          {g.units.map(([unit, chapters]) => (
            <div key={unit}>
              <p className="mb-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">{unit}</p>
              <ul className="space-y-0.5">
                {chapters.map((ch) => {
                  n += 1;
                  const on = ch === current;
                  return (
                    <li key={ch} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${on ? 'bg-brand-50' : 'hover:bg-slate-50'}`}>
                      <ChapterTick chapter={ch} />
                      <Link href={`/courses/${course.id}/${chapterSlug(ch)}`} aria-current={on ? 'page' : undefined}
                        className={`min-w-0 flex-1 truncate ${on ? 'font-semibold text-brand-800' : covered.has(ch) ? 'text-slate-800' : 'text-slate-400'}`}>
                        <span className="mr-1 tabular-nums text-slate-400">{n}.</span>{ch}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      ))}
    </nav>
  );
}

export default async function Lesson({ params }: { params: Promise<{ course: string; chapter: string }> }) {
  const p = await params; const f = findChapter(p.course, p.chapter);
  if (!f) notFound();
  const { course, name } = f;
  const [notes, allNotes, questions, videos, solved] = await Promise.all([getNotesForChapter(name), getNotes(), getQuestions(), getVideosPublic(), getSolved()]);
  const covered = new Set(allNotes.flatMap((n) => n.topics ?? []));
  const slugs = new Set(notes.map((n) => n.slug));
  const mine = questions.filter((q) => q.note_slug && slugs.has(q.note_slug));
  const mcqs = mine.filter((q) => q.type === 'MCQ').slice(0, 8);
  const written = mine.filter((q) => q.type !== 'MCQ');
  const vids = videos.filter((v) => v.note_slug && slugs.has(v.note_slug));
  const sol = solved.filter((s) => s.note_slug && slugs.has(s.note_slug));
  const labs = [...new Set(notes.map((n) => n.lab).filter(Boolean))].map((id) => labById(id!)).filter(Boolean);
  const all = course.groups.flatMap((g) => g.units.flatMap((u) => u[1]));
  const i = all.indexOf(name), prev = all[i - 1], next = all[i + 1];
  const tabs = [
    notes.length && ['notes', 'Notes'], vids.length && ['videos', 'Videos'], labs.length && ['lab', 'V-Lab'],
    mcqs.length && ['mcq', 'MCQs'], written.length && ['numericals', 'Numericals'], sol.length && ['solved', 'Solved'],
  ].filter(Boolean) as [string, string][];
  const empty = !tabs.length;

  return (
    <ProgressProvider course={course.id}>
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-12 lg:py-10">
        {/* Chapter list: a sidebar on desktop, a fold-out on phones */}
        <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto lg:pr-2">
          <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 hover:text-brand-900"><ArrowLeft className="h-4 w-4" />{course.title}</Link>
          <details className="group mt-4 rounded-xl border border-slate-200 lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-semibold text-brand-950">
              Chapter {i + 1} of {all.length} · All chapters <ChevronDown className="h-4 w-4 transition group-open:rotate-180" />
            </summary>
            <div className="max-h-[60vh] overflow-y-auto border-t border-slate-100 p-3"><ChapterNav course={course} current={name} covered={covered} /></div>
          </details>
          <div className="mt-5 hidden lg:block"><ChapterNav course={course} current={name} covered={covered} /></div>
        </aside>

        <article className="min-w-0">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-slate-500">
            <Link href={`/courses/${course.id}`} className="hover:text-brand-700">{course.title}</Link>
            <ChevronRight className="h-3.5 w-3.5" /><span>{f.group.title ? `${f.group.title} · ` : ''}{f.unit}</span>
            <ChevronRight className="h-3.5 w-3.5" /><span>Chapter {i + 1}</span>
          </nav>
          <h1 className="mt-3 text-3xl font-semibold sm:text-[2.6rem]">{name}</h1>
          <label className="mt-4 inline-flex items-center gap-2 text-sm text-slate-700"><ChapterTick chapter={name} />Mark this chapter as done</label>

          {tabs.length > 1 && (
            <nav aria-label="On this page" className="sticky top-[72px] z-10 -mx-4 mt-6 flex gap-1 overflow-x-auto border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:mx-0 sm:px-0">
              {tabs.map(([id, label]) => (
                <a key={id} href={`#${id}`} className="shrink-0 border-b-2 border-transparent px-3 py-3 text-sm font-semibold text-slate-600 hover:border-brand-300 hover:text-brand-800">{label}</a>
              ))}
            </nav>
          )}

          <div className="mt-8 space-y-12">
            {empty && (
              <div className="card p-6 text-slate-600">
                <p className="font-semibold text-brand-950">This chapter is coming soon.</p>
                <p className="mt-1">Notes for {name} are not ready yet. Meanwhile, send your question and get a reply from the teacher.</p>
                <Link href="/about#ask" className="btn-outline mt-4">Ask a question</Link>
              </div>
            )}

            {notes.length > 0 && (
              <section id="notes" className="scroll-mt-32">
                <h2 className="text-2xl font-semibold">Notes</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {notes.map((n) => (
                    <Link key={n.slug} href={`/notes/${n.slug}`} className="card group flex flex-col p-5 hover:border-brand-300 hover:shadow-lift">
                      <BookOpen className="h-5 w-5 text-brand-600" />
                      <p className="mt-3 font-semibold text-brand-950 group-hover:text-brand-700">{n.title}</p>
                      <p className="mt-1 line-clamp-2 flex-1 text-sm text-slate-600">{n.summary}</p>
                      <p className="mt-3 text-xs text-slate-500">{readingMinutes(n.body)} min study · {n.formulas.length} formulas</p>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {vids.length > 0 && (
              <section id="videos" className="scroll-mt-32">
                <h2 className="text-2xl font-semibold">Video lessons</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {vids.map((v) => {
                    const id = youtubeId(v.youtube_url);
                    return id ? (
                      <div key={v.id} className="card overflow-hidden">
                        <div className="aspect-video bg-slate-900"><iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`} title={v.title} className="size-full" loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen /></div>
                        <p className="p-4 text-sm font-semibold text-brand-950">{v.title}</p>
                      </div>
                    ) : (
                      <Link key={v.id} href={`/videos?chapter=${v.note_slug}`} className="card flex items-center gap-3 p-4 hover:border-brand-300">
                        {v.locked ? <Lock className="h-5 w-5 text-accent-600" /> : <PlayCircle className="h-5 w-5 text-brand-600" />}
                        <span className="text-sm font-semibold text-brand-950">{v.title}{v.locked ? <span className="ml-1 font-normal text-slate-500">(Premium)</span> : null}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {labs.length > 0 && (
              <section id="lab" className="scroll-mt-32 rounded-xl border border-brand-100 bg-brand-50/60 p-6">
                <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-950"><FlaskConical className="h-5 w-5 text-brand-600" />See it move in the V-Lab</h2>
                <p className="mt-1 text-sm text-slate-600">Change the values and watch what happens, then check with the formula.</p>
                <div className="mt-4 flex flex-wrap gap-2">{labs.map((l) => <Link key={l!.id} href={`/lab/${l!.id}`} className="btn-primary">{l!.title}</Link>)}</div>
              </section>
            )}

            {mcqs.length > 0 && <div className="scroll-mt-32"><QuickCheck questions={mcqs} title="MCQs" /></div>}

            {written.length > 0 && (
              <section id="numericals" className="card flex scroll-mt-32 flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-950"><ListChecks className="h-5 w-5 text-brand-600" />Numericals and written questions</h2>
                  <p className="mt-1 text-sm text-slate-600">{written.length} question{written.length > 1 ? 's' : ''} with model answers and marking schemes.</p>
                </div>
                <Link href={`/practice?chapter=${[...slugs][0]}`} className="btn-outline">Practise them</Link>
              </section>
            )}

            {sol.length > 0 && (
              <section id="solved" className="card flex scroll-mt-32 flex-wrap items-center justify-between gap-4 p-6">
                <div>
                  <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-950"><Trophy className="h-5 w-5 text-brand-600" />Solved exam questions</h2>
                  <p className="mt-1 text-sm text-slate-600">{sol.length} past question{sol.length > 1 ? 's' : ''} solved step by step.</p>
                </div>
                <Link href={`/old-is-gold?course=${course.id}#${sol[0].id}`} className="btn-outline">Open Old is Gold</Link>
              </section>
            )}

            <nav className="grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-2" aria-label="Chapter navigation">
              {prev ? <Link href={`/courses/${course.id}/${chapterSlug(prev)}`} className="card p-5 hover:border-brand-300"><span className="flex items-center gap-1 text-xs font-semibold text-slate-500"><ArrowLeft className="h-3.5 w-3.5" />Previous chapter</span><span className="mt-1 block font-semibold text-brand-950">{prev}</span></Link> : <span />}
              {next ? <Link href={`/courses/${course.id}/${chapterSlug(next)}`} className="card p-5 text-right hover:border-brand-300"><span className="flex items-center justify-end gap-1 text-xs font-semibold text-slate-500">Next chapter<ArrowRight className="h-3.5 w-3.5" /></span><span className="mt-1 block font-semibold text-brand-950">{next}</span></Link> : null}
            </nav>
          </div>
        </article>
      </div>
    </ProgressProvider>
  );
}
