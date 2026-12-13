'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { createBooking, type StudentState } from '@/lib/actions/student';
import { formatNpr } from '@/lib/format';
import { PLAN_KIND_LABEL, type Plan } from '@/lib/types';

function Go() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-accent w-full py-3.5 text-base">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}Continue to payment<ArrowRight className="h-4 w-4" /></button>;
}

export default function BookingForm({ plans, selected }: { plans: Plan[]; selected?: number }) {
  const [state, action] = useActionState<StudentState, FormData>(createBooking, null);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kathmandu' });
  return (
    <form action={action} className="space-y-6">
      <fieldset>
        <legend className="label">What would you like?</legend>
        <div className="grid gap-3">
          {plans.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center gap-4 rounded-xl border-2 border-slate-200 p-4 has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50">
              <input type="radio" name="plan_id" value={p.id} defaultChecked={p.id === selected} required className="h-4 w-4 accent-brand-600" />
              <span className="flex-1">
                <span className="block font-semibold text-brand-900">{p.title}</span>
                <span className="text-xs text-slate-500">{PLAN_KIND_LABEL[p.kind]}</span>
              </span>
              <span className="text-right font-semibold text-brand-900">{formatNpr(p.price_npr)}<span className="block text-xs font-normal text-slate-500">{p.price_label}</span></span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="preferred_date" className="label">Preferred start date</label>
          <input id="preferred_date" name="preferred_date" type="date" min={today} className="input" />
        </div>
        <div>
          <label htmlFor="preferred_time" className="label">Preferred time</label>
          <select id="preferred_time" name="preferred_time" className="input">
            <option>Morning (6–9 AM)</option><option>Day (10 AM–3 PM)</option><option>Evening (4–7 PM)</option><option>Night (7–9 PM)</option><option>Any time</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="topic" className="label">Topic / chapter you need help with</label>
        <input id="topic" name="topic" maxLength={200} className="input" placeholder="e.g. Photoelectric effect numericals" />
      </div>
      <div>
        <label htmlFor="message" className="label">Anything else? <span className="font-normal text-slate-400">(optional)</span></label>
        <textarea id="message" name="message" rows={3} maxLength={2000} className="input" />
      </div>
      {state && !state.ok && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</p>}
      <Go />
    </form>
  );
}
