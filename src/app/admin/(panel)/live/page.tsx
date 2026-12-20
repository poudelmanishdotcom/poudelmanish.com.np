import Link from 'next/link';
import { Pencil } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import Flash from '@/components/admin/Flash';
import { ClassLinkForm, LiveClassForm } from '@/components/admin/LiveForms';
import { requireAdmin } from '@/lib/admin';
import { deleteLiveClass } from '@/lib/actions/admin';
import { DAYS, time12 } from '@/lib/live';
import { courseLabel } from '@/data/courses';
import type { LiveClass } from '@/lib/types';

export default async function AdminLive({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; edit?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const [{ data }, { data: priv }] = await Promise.all([
    db.from('live_classes').select('*').order('day').order('start_time'),
    db.from('private_settings').select('live_class_link').eq('id', 1).maybeSingle(),
  ]);
  const rows = (data ?? []) as LiveClass[];
  const editing = rows.find((r) => r.id === Number(sp.edit));
  return (
    <>
      <AdminTitle title="Live class timetable" text="Your weekly classes. Students see them on the Live classes page with a countdown to the next one." />
      <Flash saved={sp.saved} deleted={sp.deleted} />
      <div className="space-y-6">
        <ClassLinkForm link={priv?.live_class_link ?? ''} />
        <LiveClassForm c={editing} />
        <div className="card divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
              <span className="w-28 font-semibold text-brand-900">{DAYS[r.day]}</span>
              <span className="w-24 font-mono text-sm">{time12(r.start_time)}</span>
              <span className="min-w-0 flex-1"><span className="font-medium">{r.topic}</span><span className="block text-xs text-slate-500">{courseLabel(r.course)} · {r.minutes} min{r.status === 'draft' ? ' · hidden' : ''}</span></span>
              <Link href={`/admin/live?edit=${r.id}`} className="btn-ghost px-2.5 py-1.5" aria-label={`Edit ${r.topic}`}><Pencil className="h-4 w-4" /></Link>
              <DeleteButton action={deleteLiveClass} id={r.id} what={`the ${DAYS[r.day]} ${r.topic} class`} small />
            </div>
          ))}
          {!rows.length && <p className="p-8 text-center text-slate-500">No classes yet. Add your first one above.</p>}
        </div>
      </div>
    </>
  );
}
