import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import MockTestForm, { type PickQuestion, type Picked } from '@/components/admin/MockTestForm';
import { requireAdmin } from '@/lib/admin';
import { deleteMockTest } from '@/lib/actions/admin';
import type { MockTest } from '@/lib/types';

export default async function EditMockTest({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();
  let test: MockTest | undefined;
  let selected: Picked[] = [];
  if (id !== 'new') {
    const [{ data }, { data: links }] = await Promise.all([
      db.from('mock_tests').select('*').eq('id', Number(id)).maybeSingle(),
      db.from('mock_test_questions').select('question_id,position,section').eq('test_id', Number(id)).order('section').order('position'),
    ]);
    if (!data) notFound();
    test = { ...data, question_count: links?.length ?? 0 } as MockTest;
    selected = (links ?? []).map((l) => ({ id: l.question_id as number, section: Number(l.section ?? 0) }));
  }
  const [{ data: questions }, { data: chapters }] = await Promise.all([
    db.from('questions').select('id,question,marks,type,note_slug,grade,course,in_practice').order('sort_order').order('id'),
    db.from('notes').select('slug,title').order('grade').order('sort_order'),
  ]);
  return (
    <>
      <Link href="/admin/mock-tests" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All tests</Link>
      <AdminTitle title={test ? 'Edit mock test' : 'Create a mock test'}>
        {test?.id && <DeleteButton action={deleteMockTest} id={test.id} what="this test and all its results" />}
      </AdminTitle>
      <MockTestForm test={test} selected={selected} questions={(questions ?? []) as PickQuestion[]} chapters={chapters ?? []} />
    </>
  );
}
