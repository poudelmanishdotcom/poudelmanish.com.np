import { FileText } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import Flash from '@/components/admin/Flash';
import ResourceForm from '@/components/admin/ResourceForm';
import { requireAdmin } from '@/lib/admin';
import { deleteResource } from '@/lib/actions/admin';
import { formatDate } from '@/lib/format';

export default async function AdminDownloads({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('resources').select('*').order('created_at', { ascending: false });
  return (
    <>
      <AdminTitle title="PDF downloads" text="Files listed on the Downloads page. To attach a PDF to a chapter, edit the note instead." />
      <Flash {...sp} />
      <div className="grid gap-6 xl:grid-cols-[1fr_1.1fr]">
        <ResourceForm />
        <div className="card overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {(data ?? []).map((r) => (
              <li key={r.id} className="flex items-center gap-4 px-5 py-4">
                <FileText className="h-6 w-6 shrink-0 text-accent-600" />
                <div className="min-w-0 flex-1">
                  <a href={r.file_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-900 hover:underline">{r.title}</a>
                  <p className="text-xs text-slate-500">{r.unit || 'General'} · {formatDate(r.created_at)}</p>
                </div>
                <DeleteButton action={deleteResource} id={r.id} what={`“${r.title}”`} small />
              </li>
            ))}
            {!data?.length && <li className="p-10 text-center text-slate-500">No PDFs uploaded yet.</li>}
          </ul>
        </div>
      </div>
    </>
  );
}
