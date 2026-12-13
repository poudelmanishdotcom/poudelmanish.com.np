'use client';

import { useActionState } from 'react';
import { savePlan, type FormState } from '@/lib/actions/admin';
import { PLAN_KIND_LABEL, type Plan, type PlanKind } from '@/lib/types';
import SaveBar from './SaveBar';

export default function PlanForm({ plan }: { plan?: Plan }) {
  const [state, action] = useActionState<FormState, FormData>(savePlan, null);
  return (
    <form action={action} className="space-y-6">
      {plan?.id && <input type="hidden" name="id" value={plan.id} />}
      <section className="card space-y-5 p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="p-kind" className="label">Type</label>
            <select id="p-kind" name="kind" className="input" defaultValue={plan?.kind ?? 'one_to_one'}>
              {(Object.keys(PLAN_KIND_LABEL) as PlanKind[]).map((k) => <option key={k} value={k}>{PLAN_KIND_LABEL[k]}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="p-title" className="label">Title *</label>
            <input id="p-title" name="title" required className="input" defaultValue={plan?.title} placeholder="e.g. One-to-one doubt session" />
          </div>
        </div>
        <div>
          <label htmlFor="p-desc" className="label">Short description</label>
          <textarea id="p-desc" name="description" rows={2} className="input" defaultValue={plan?.description} />
        </div>
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor="p-price" className="label">Price (Rs) *</label>
            <input id="p-price" name="price_npr" type="number" min={0} required className="input" defaultValue={plan?.price_npr ?? 0} />
          </div>
          <div>
            <label htmlFor="p-label" className="label">Price note</label>
            <input id="p-label" name="price_label" className="input" defaultValue={plan?.price_label} placeholder="per hour / per month" />
          </div>
          <div>
            <label htmlFor="p-days" className="label">Premium days included</label>
            <input id="p-days" name="premium_days" type="number" min={0} className="input" defaultValue={plan?.premium_days ?? 0} />
            <p className="mt-1 text-xs text-slate-500">Given automatically when you confirm the payment. 0 = none.</p>
          </div>
        </div>
        <div>
          <label htmlFor="p-feat" className="label">What&apos;s included (one per line)</label>
          <textarea id="p-feat" name="features" rows={5} className="input" defaultValue={plan?.features?.join('\n')} placeholder={'Live on Zoom / Google Meet\nAsk any doubt\nRecording shared after class'} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="p-sort" className="label">Order (smaller shows first)</label>
            <input id="p-sort" name="sort_order" type="number" className="input" defaultValue={plan?.sort_order ?? 0} />
          </div>
          <label className="mt-7 flex items-center gap-2.5 text-sm font-medium text-slate-700">
            <input type="checkbox" name="highlight" defaultChecked={plan?.highlight} className="h-4 w-4 accent-accent-500" />
            Highlight as “Most popular”
          </label>
        </div>
      </section>
      <SaveBar status={plan?.status} viewHref="/classes" message={state} />
    </form>
  );
}
