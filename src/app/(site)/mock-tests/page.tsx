import type { Metadata } from 'next';
import { Timer } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import MockTestCard, { testCourse } from '@/components/MockTestCard';
import { COURSES } from '@/data/courses';
import { getMockTests } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Mock Tests',
  description: 'Timed physics mock tests and full exam papers for NEB, A Level and CTEVT, with instant results, full solutions and a leaderboard.',
  alternates: { canonical: '/mock-tests' },
};

export default async function MockTestsPage() {
  const tests = await getMockTests();
  return (
    <>
      <PageHeader eyebrow="Mock tests · Exam practice" title="Practise under real exam pressure">
        Quick MCQ tests marked instantly, and full exam papers in the real format. Your teacher marks the written answers.
      </PageHeader>
      <section className="container-x py-10">
        {tests.length ? (
          <div className="space-y-12">
            {COURSES.map((c) => ({ c, list: tests.filter((t) => testCourse(t) === c.id) })).filter((g) => g.list.length).map(({ c, list }) => (
              <div key={c.id}>
                <h2 className="text-2xl font-semibold">{c.title}<span className="ml-2 text-base font-normal text-slate-500">{c.format}</span></h2>
                <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.map((t) => <MockTestCard key={t.id} t={t} />)}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center"><Timer className="mx-auto h-10 w-10 text-accent-500" /><h2 className="mt-4 text-xl font-semibold">New mock tests are coming soon</h2></div>
        )}
      </section>
    </>
  );
}
