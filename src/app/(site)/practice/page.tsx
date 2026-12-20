import type { Metadata } from 'next';
import { Suspense } from 'react';
import PageHeader from '@/components/PageHeader';
import PracticeBank from '@/components/PracticeBank';
import { getNotes, getQuestions } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Practice Questions & Quiz',
  description: 'Physics MCQs for NEB, A Level and CTEVT with instant marking, plus short, long and numerical questions with model answers.',
  alternates: { canonical: '/practice' },
};

export default async function PracticePage() {
  const [questions, notes] = await Promise.all([getQuestions(), getNotes()]);
  const chapters = notes.map((n) => ({ slug: n.slug, title: n.title }));
  return (
    <>
      <PageHeader eyebrow="Practice · All courses" title="Practise like it's the real exam">
        Pick an answer to see if you&apos;re right. For written questions, try first, then open the model answer and marking scheme.
      </PageHeader>
      <section className="container-x py-10">
        <Suspense fallback={<p className="text-slate-500">Loading questions…</p>}>
          <PracticeBank questions={questions} chapters={chapters} />
        </Suspense>
      </section>
    </>
  );
}
