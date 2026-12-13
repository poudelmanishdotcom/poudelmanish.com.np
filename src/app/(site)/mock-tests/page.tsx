import type { Metadata } from 'next';
import { Timer } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import MockTestCard from '@/components/MockTestCard';
import { getMockTests } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Mock Tests',
  description: 'Timed NEB Class 11 and 12 physics mock tests with instant results, full solutions and a leaderboard.',
  alternates: { canonical: '/mock-tests' },
};

export default async function MockTestsPage() {
  const tests = await getMockTests();
  return (
    <>
      <PageHeader eyebrow="Mock tests · Exam practice" title="Practise under real exam pressure">
        Timed tests, marked instantly. See your rank, then review every answer with the full solution.
      </PageHeader>
      <section className="container-x py-10">
        {tests.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{tests.map((t) => <MockTestCard key={t.id} t={t} />)}</div>
        ) : (
          <div className="card p-12 text-center"><Timer className="mx-auto h-10 w-10 text-accent-500" /><h2 className="mt-4 text-xl font-semibold">New mock tests are coming soon</h2></div>
        )}
      </section>
    </>
  );
}
