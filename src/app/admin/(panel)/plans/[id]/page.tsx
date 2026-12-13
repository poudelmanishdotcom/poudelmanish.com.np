import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import PlanForm from '@/components/admin/PlanForm';
import { requireAdmin } from '@/lib/admin';
import { deletePlan } from '@/lib/actions/admin';
import type { Plan } from '@/lib/types';

export default async function EditPlan({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let plan: Plan | undefined;
  if (id !== 'new') {
    const { db } = await requireAdmin();
    const { data } = await db.from('plans').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    plan = data as Plan;
  }
  return (
    <>
      <Link href="/admin/plans" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All classes</Link>
      <AdminTitle title={plan ? 'Edit class / plan' : 'Add a class / plan'} text="Old bookings keep the price they were made at.">
        {plan?.id && <DeleteButton action={deletePlan} id={plan.id} what="this plan" />}
      </AdminTitle>
      <PlanForm plan={plan} />
    </>
  );
}
