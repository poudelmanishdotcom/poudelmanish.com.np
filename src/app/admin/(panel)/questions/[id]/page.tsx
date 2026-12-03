import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import QuestionForm from '@/components/admin/QuestionForm';
import { requireAdmin } from '@/lib/admin';
import { deleteQuestion } from '@/lib/actions/admin';
import type { Question } from '@/lib/types';

export default async function EditQuestion({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();
  const { data: notes } = await db.from('notes').select('slug,title').order('sort_order');
  let q: Question | undefined;
  if (id !== 'new') {
    const { data } = await db.from('questions').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    q = { ...(data as Question), marks: Number(data.marks) };
  }
  return (
    <>
      <Link href="/admin/questions" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All questions</Link>
      <AdminTitle title={q ? 'Edit question' : 'Add a question'}>
        {q && <DeleteButton action={deleteQuestion} id={q.id} what="this question" />}
      </AdminTitle>
      <QuestionForm q={q} chapters={notes ?? []} />
    </>
  );
}
