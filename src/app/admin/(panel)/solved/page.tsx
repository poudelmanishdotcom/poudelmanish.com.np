import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { courseLabel } from '@/data/courses';

export default async function AdminSolved({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('solved_questions').select('id,course,year,label,marks,question,status').order('course').order('sort_order').order('id');
  return (
    <>
      <AdminTitle title="Old is Gold" text="Past exam questions solved step by step. Add a photo of your handwritten solution or a video if you like.">
        <Link href="/admin/solved/new" className="btn-primary"><Plus className="h-4 w-4" />Add a solved question</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="card divide-y divide-slate-100">
        {(data ?? []).map((s) => (
          <Link key={s.id} href={`/admin/solved/${s.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50">
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium text-brand-900">{s.label || s.question.slice(0, 80)}</span>
              <span className="text-xs text-slate-500">{courseLabel(s.course)} · {s.year} · {Number(s.marks)} marks</span>
            </span>
            <StatusBadge status={s.status} />
            <Pencil className="h-4 w-4 text-slate-400" />
          </Link>
        ))}
        {!data?.length && <p className="p-10 text-center text-slate-500">Nothing here yet.</p>}
      </div>
    </>
  );
}
