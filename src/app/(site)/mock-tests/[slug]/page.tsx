import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Clock, Crown, ListChecks, MinusCircle, Play, Trophy } from 'lucide-react';
import { getLeaderboard, getMockTest, getMockTests } from '@/lib/content';
import MarksBars from '@/components/courses/MarksBars';
import { testCourse } from '@/components/MockTestCard';
import { courseOf } from '@/data/courses';

export const revalidate = 60;

export async function generateStaticParams() {
  return (await getMockTests()).map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = await getMockTest((await params).slug);
  return t ? { title: t.title, description: t.description, alternates: { canonical: `/mock-tests/${t.slug}` } } : {};
}

export default async function MockTestPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getMockTest((await params).slug);
  if (!t) notFound();
  const board = await getLeaderboard(t.id);
  const course = courseOf(testCourse(t));
  const sections = t.sections ?? [];
  const exam = sections.length > 1 || !!course?.id.startsWith('ctevt');
  const rules = [
    exam ? `${t.question_count} questions in ${sections.length} groups, ${t.duration_minutes} minutes. Write your answers in the boxes; your teacher marks them.` : `${t.question_count} multiple-choice questions, ${t.duration_minutes} minutes.`,
    ...sections.filter((s) => s.pick).map((s) => `${s.name}: attempt any ${s.pick}. Only your best ${s.pick} count.`),
    t.negative_mark > 0 ? `Each wrong answer takes away ${t.negative_mark} of that question's marks. Skipped questions lose nothing.` : 'No negative marking: attempt every question.',
    'The timer keeps running if you close the page. Your answers are saved on this device.',
    'The test submits itself when time is up.',
    exam ? 'MCQs are marked straight away. Written marks appear in your result once checked.' : 'You see your score, rank and the full solutions right after submitting.',
  ];
  return (
    <section className="container-x py-10">
      <Link href="/mock-tests" className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600"><ArrowLeft className="h-4 w-4" />All mock tests</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-7 sm:p-9">
          <div className="flex items-center gap-2">
            <span className="chip">{course?.title ?? `Class ${t.grade}`}</span>
            {t.is_free ? <span className="chip-accent">Free</span> : <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-medium text-white"><Crown className="h-3 w-3" />Premium</span>}
          </div>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{t.title}</h1>
          {t.description && <p className="mt-3 text-lg text-slate-600">{t.description}</p>}
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[[ListChecks, 'Questions', t.question_count], [Clock, 'Minutes', t.duration_minutes], [MinusCircle, 'Negative', t.negative_mark > 0 ? `−${t.negative_mark}` : 'None']].map(([Icon, l, v]) => {
              const I = Icon as typeof Clock;
              return (
                <div key={l as string} className="rounded-xl bg-brand-50 px-3 py-4">
                  <I className="mx-auto h-5 w-5 text-brand-600" />
                  <dd className="mt-1 font-display text-2xl font-semibold text-brand-900">{v as string}</dd>
                  <dt className="text-xs text-slate-500">{l as string}</dt>
                </div>
              );
            })}
          </dl>
          {sections.length > 1 && (
            <ul className="mt-6 divide-y divide-slate-100 rounded-xl border border-slate-200">
              {sections.map((s) => <li key={s.name} className="flex flex-wrap justify-between gap-2 px-4 py-2.5 text-sm"><span className="font-semibold text-brand-900">{s.name}</span><span className="text-slate-600">{s.sub}{s.pick ? ` · any ${s.pick}` : ''}</span></li>)}
            </ul>
          )}
          <h2 className="mt-8 font-sans text-base font-semibold text-brand-900">Instructions</h2>
          <ul className="mt-3 space-y-2">
            {rules.map((r) => <li key={r} className="flex gap-2.5 text-sm text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent-500" />{r}</li>)}
          </ul>
          <Link href={`/mock-tests/${t.slug}/take`} className="btn-accent mt-8 px-8 py-3.5 text-base"><Play className="h-4 w-4 fill-current" />Start the test</Link>
          <p className="mt-3 text-xs text-slate-500">You need a free account to take tests, so your results are saved.</p>
        </div>

        <aside className="h-fit space-y-5">
          {course && exam ? <div className="card p-6"><MarksBars paper={course.paper} title={`${course.title} · ${course.format}`} /></div> : null}
          <div className="card p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-900"><Trophy className="h-5 w-5 text-accent-500" />Leaderboard</h2>
          <ol className="mt-4 space-y-2">
            {board.map((r, i) => (
              <li key={i} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i < 3 ? 'bg-accent-50' : 'bg-slate-50'}`}>
                <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-accent-500 text-white' : i < 3 ? 'bg-accent-200 text-accent-700' : 'bg-white text-slate-600'}`}>{i + 1}</span>
                <span className="flex-1 font-medium text-slate-800">{r.name}</span>
                <span className="font-semibold text-brand-900">{Number(r.score)}/{Number(r.total_marks)}</span>
                <span className="w-12 text-right text-xs text-slate-500">{r.minutes} min</span>
              </li>
            ))}
            {!board.length && <li className="text-sm text-slate-500">No one has taken this test yet. Be the first!</li>}
          </ol>
          </div>
        </aside>
      </div>
    </section>
  );
}
