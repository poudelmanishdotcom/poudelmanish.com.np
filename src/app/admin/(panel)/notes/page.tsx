import { courseLabel, itemCourse } from '@/data/courses';
import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';

export default async function AdminNotes({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('notes').select('id,title,unit,grade,course,topics,status,updated_at,slug').order('sort_order').order('updated_at', { ascending: false });
  return (
    <>
      <AdminTitle title="Notes" text="Chapter notes shown on the Notes page.">
        <Link href="/admin/notes/new" className="btn-primary"><Plus className="h-4 w-4" />Add a note</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {(data ?? []).map((n) => (
            <li key={n.id}>
              <Link href={`/admin/notes/${n.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-brand-900">{n.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{n.unit} · {courseLabel(itemCourse(n))} · {n.topics?.length ? `${n.topics.length} chapters` : 'no chapters linked'} · Updated {formatDate(n.updated_at)}</p>
                </div>
                <StatusBadge status={n.status} />
                <span className="btn-ghost px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
              </Link>
            </li>
          ))}
          {!data?.length && <li className="p-10 text-center text-slate-500">No notes yet. Click “Add a note” to write your first one.</li>}
        </ul>
      </div>
    </>
  );
}
