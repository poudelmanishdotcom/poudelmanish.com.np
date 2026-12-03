import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';

export default async function AdminBlog({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('posts').select('id,title,status,published_at,updated_at').order('updated_at', { ascending: false });
  return (
    <>
      <AdminTitle title="Blog" text="Study tips, guides and announcements.">
        <Link href="/admin/blog/new" className="btn-primary"><Plus className="h-4 w-4" />Write a post</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {(data ?? []).map((p) => (
            <li key={p.id}>
              <Link href={`/admin/blog/${p.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-brand-900">{p.title}</p>
                  <p className="mt-0.5 text-xs text-slate-500">Updated {formatDate(p.updated_at)}</p>
                </div>
                <StatusBadge status={p.status} />
                <span className="btn-ghost px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
              </Link>
            </li>
          ))}
          {!data?.length && <li className="p-10 text-center text-slate-500">No posts yet.</li>}
        </ul>
      </div>
    </>
  );
}
