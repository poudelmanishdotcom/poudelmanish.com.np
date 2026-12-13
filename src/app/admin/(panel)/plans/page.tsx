import Link from 'next/link';
import { Pencil, Plus, Star } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { formatNpr } from '@/lib/format';
import { PLAN_KIND_LABEL, type PlanKind } from '@/lib/types';

export default async function AdminPlans({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('plans').select('*').order('sort_order').order('id');
  return (
    <>
      <AdminTitle title="Classes & prices" text="What students can book on the Classes page, and how much it costs.">
        <Link href="/admin/plans/new" className="btn-primary"><Plus className="h-4 w-4" />Add a class / plan</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {(data ?? []).map((p) => (
          <Link key={p.id} href={`/admin/plans/${p.id}`} className="card flex flex-col p-5 transition hover:border-brand-300 hover:shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="chip">{PLAN_KIND_LABEL[p.kind as PlanKind]}</span>
              <StatusBadge status={p.status} />
            </div>
            <h2 className="mt-3 flex items-center gap-2 font-sans text-lg font-semibold text-brand-900">{p.title}{p.highlight && <Star className="h-4 w-4 fill-accent-400 text-accent-500" />}</h2>
            <p className="mt-1 text-2xl font-bold text-slate-900">{formatNpr(p.price_npr)} <span className="text-sm font-medium text-slate-500">{p.price_label}</span></p>
            {p.premium_days > 0 && <p className="mt-1 text-xs text-slate-500">Includes {p.premium_days} days premium</p>}
            <span className="btn-ghost mt-4 self-start px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
          </Link>
        ))}
        {!data?.length && <p className="card p-10 text-center text-slate-500 md:col-span-2 xl:col-span-3">No classes yet.</p>}
      </div>
    </>
  );
}
