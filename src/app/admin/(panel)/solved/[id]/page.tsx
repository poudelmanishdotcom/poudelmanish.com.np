import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import SolvedForm from '@/components/admin/SolvedForm';
import { requireAdmin } from '@/lib/admin';
import { deleteSolved } from '@/lib/actions/admin';
import type { Solved } from '@/lib/types';

export default async function EditSolved({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();
  let s: Solved | undefined;
  if (id !== 'new') {
    const { data } = await db.from('solved_questions').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    s = { ...data, marks: Number(data.marks) } as Solved;
  }
  const { data: notes } = await db.from('notes').select('slug,title').order('sort_order');
  return (
    <>
      <Link href="/admin/solved" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />Old is Gold</Link>
      <AdminTitle title={s ? 'Edit solved question' : 'Add a solved question'}>
        {s?.id && <DeleteButton action={deleteSolved} id={s.id} what="this solved question" />}
      </AdminTitle>
      <SolvedForm s={s} notes={notes ?? []} />
    </>
  );
}
