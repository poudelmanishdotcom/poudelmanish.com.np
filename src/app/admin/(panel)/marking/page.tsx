import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';

export default async function AdminMarking({ searchParams }: { searchParams: Promise<{ saved?: string; done?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const done = sp.done === '1';
  const base = () => db.from('mock_attempts').select('id,user_id,test_id,submitted_at,score,total_marks,written_total,written_score,marked_at')
    .gt('written_total', 0).not('submitted_at', 'is', null);
  const { data: rows } = done
    ? await base().not('marked_at', 'is', null).order('marked_at', { ascending: false }).limit(50)
    : await base().is('marked_at', null).order('submitted_at');
  const userIds = [...new Set((rows ?? []).map((r) => r.user_id))];
  const testIds = [...new Set((rows ?? []).map((r) => r.test_id))];
  const [{ data: people }, { data: tests }] = await Promise.all([
    userIds.length ? db.from('profiles').select('id,full_name,email').in('id', userIds) : Promise.resolve({ data: [] as { id: string; full_name: string; email: string }[] }),
    testIds.length ? db.from('mock_tests').select('id,title').in('id', testIds) : Promise.resolve({ data: [] as { id: number; title: string }[] }),
  ]);
  const who = (id: string) => { const p = people?.find((x) => x.id === id); return p?.full_name || p?.email || 'Student'; };
  const test = (id: number) => tests?.find((t) => t.id === id)?.title ?? 'Test';
  return (
    <>
      <AdminTitle title="Mark written answers" text="Students’ written answers from exam papers. MCQs are already marked." />
      <Flash saved={sp.saved} />
      <div className="mb-4 flex gap-2">
        <Link href="/admin/marking" className={`rounded-full border px-4 py-1.5 text-sm font-medium ${!done ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200'}`}>To mark</Link>
        <Link href="/admin/marking?done=1" className={`rounded-full border px-4 py-1.5 text-sm font-medium ${done ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200'}`}>Marked</Link>
      </div>
      <div className="card divide-y divide-slate-100">
        {(rows ?? []).map((r) => (
          <Link key={r.id} href={`/admin/marking/${r.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50">
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-brand-900">{who(r.user_id)}</span>
              <span className="text-xs text-slate-500">{test(r.test_id)} · sent {formatDate(r.submitted_at)} · MCQ {Number(r.score)}/{Number(r.total_marks)}</span>
            </span>
            <span className="chip">{done ? `${Number(r.written_score)} / ${Number(r.written_total)}` : `${Number(r.written_total)} marks to mark`}</span>
            <ChevronRight className="h-4 w-4 text-slate-400" />
          </Link>
        ))}
        {!rows?.length && <p className="p-10 text-center text-slate-500">{done ? 'Nothing marked yet.' : 'All caught up. No answers waiting.'}</p>}
      </div>
    </>
  );
}
