import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ResultView, { type MockResult } from '@/components/mock/ResultView';
import { requireStudent } from '@/lib/user';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Test result', robots: { index: false } };

export default async function ResultPage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const { db } = await requireStudent(`/mock-tests/${slug}/result/${id}`);
  const { data, error } = await db.rpc('get_mock_result', { p_attempt: Number(id) });
  if (error || !data) notFound();
  return <section className="container-x max-w-4xl py-10"><ResultView r={data as MockResult} /></section>;
}
