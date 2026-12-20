import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import MockRunner from '@/components/mock/MockRunner';
import { demoTestQuestions, getMockTest } from '@/lib/content';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Taking test', robots: { index: false } };

export default async function TakeTest({ params }: { params: Promise<{ slug: string }> }) {
  const t = await getMockTest((await params).slug);
  if (!t) notFound();
  // Demo mode (no database yet): run the test in the browser with the built-in MCQs so it can be previewed.
  const demo = isSupabaseConfigured() ? undefined : {
    duration: t.duration_minutes,
    negative: t.negative_mark,
    sections: t.sections ?? [],
    questions: demoTestQuestions(t.slug).map((q) => ({ id: q.id, type: q.type, section: q.section, question: q.question, options: q.type === 'MCQ' ? q.options : [], marks: q.marks, correct_index: q.correct_index, solution: q.solution })),
  };
  return (
    <section className="container-x py-6 sm:py-8">
      <MockRunner slug={t.slug} title={t.title} demo={demo} />
    </section>
  );
}
