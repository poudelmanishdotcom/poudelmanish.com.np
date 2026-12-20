import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import MarkingForm from '@/components/admin/MarkingForm';
import { requireAdmin } from '@/lib/admin';

type R = {
  attempt: { id: number; score: number; total_marks: number; written_total: number; written_score: number | null; written_feedback: string | null; marked_at: string | null };
  test: { title: string; sections: { name: string; pick?: number }[] | null };
  questions: { id: number; type: string; question: string; marks: number; solution: string; section: number; answer_text: string | null }[];
};

export default async function MarkOne({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();
  const [{ data, error }, { data: row }] = await Promise.all([
    db.rpc('get_mock_result', { p_attempt: Number(id) }),
    db.from('mock_attempts').select('user_id').eq('id', Number(id)).maybeSingle(),
  ]);
  if (error || !data) notFound();
  const r = data as R;
  const { data: p } = row ? await db.from('profiles').select('full_name,email,phone').eq('id', row.user_id).maybeSingle() : { data: null };
  const written = r.questions.filter((q) => q.type !== 'MCQ').map((q) => ({ ...q, marks: Number(q.marks), section: Number(q.section ?? 0) }));
  return (
    <>
      <Link href="/admin/marking" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All answers</Link>
      <AdminTitle title={r.test.title} text={`${p?.full_name || p?.email || 'Student'}${p?.phone ? ` · ${p.phone}` : ''} · MCQ score ${Number(r.attempt.score)}/${Number(r.attempt.total_marks)}${r.attempt.marked_at ? ' · already marked, you can change it' : ''}`} />
      <MarkingForm id={r.attempt.id} questions={written} sections={r.test.sections ?? []} total={Number(r.attempt.written_total)}
        initial={{}} feedback={r.attempt.written_feedback ?? ''} />
    </>
  );
}
