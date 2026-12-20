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

/** "Morning: 7:30 AM, 8:30 AM\nEvening: 4:00 PM" → [["Morning", [...]], ["Evening", [...]]] */
function parseTimes(src: string): [string, string[]][] {
  const rows = src.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(':'), named = i > 0 && !/^\d/.test(l);
    return [named ? l.slice(0, i).trim() : '', (named ? l.slice(i + 1) : l).split(',').map((t) => t.trim()).filter(Boolean).slice(0, 12)] as [string, string[]];
  }).filter((r) => r[1].length);
  return rows.length ? rows : [['', ['Morning', 'Day', 'Evening']]];
}

export default function BookingForm({ plans, selected, times = '' }: { plans: Plan[]; selected?: number; times?: string }) {
  const [state, action] = useActionState<StudentState, FormData>(createBooking, null);
  const slots = parseTimes(times);
  const days = Array.from({ length: 10 }, (_, i) => {
    const d = new Date(Date.now() + (i + 1) * 86400000);
    const z = { timeZone: 'Asia/Kathmandu' } as const;
    return { value: d.toLocaleDateString('en-CA', z), week: i === 0 ? 'Tomorrow' : d.toLocaleDateString('en-US', { ...z, weekday: 'short' }), day: d.toLocaleDateString('en-US', { ...z, day: 'numeric', month: 'short' }) };
  });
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
      <fieldset>
        <legend className="label">Which day would you like to start?</legend>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {days.map((d, i) => (
            <label key={d.value} className="shrink-0 cursor-pointer">
              <input type="radio" name="preferred_date" value={d.value} defaultChecked={i === 0} className="peer sr-only" />
              <span className="block min-w-[4.5rem] rounded-xl border-2 border-slate-200 px-3 py-2 text-center peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400">
                <span className="block text-xs text-slate-500">{d.week}</span>
                <span className="block font-semibold text-brand-900">{d.day}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="label">What time suits you? <span className="font-normal text-slate-500">(Nepal time)</span></legend>
        <div className="space-y-3">
          {slots.map(([group, times]) => (
            <div key={group}>
              {group ? <p className="mb-1.5 text-xs font-semibold tracking-wider text-slate-500 uppercase">{group}</p> : null}
              <div className="flex flex-wrap gap-2">
                {times.map((t) => (
                  <label key={t} className="cursor-pointer">
                    <input type="radio" name="preferred_time" value={t} className="peer sr-only" />
                    <span className="block rounded-full border-2 border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-checked:text-brand-900 peer-focus-visible:ring-2 peer-focus-visible:ring-brand-400">{t}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
          <label className="cursor-pointer">
            <input type="radio" name="preferred_time" value="Any time" defaultChecked className="peer sr-only" />
            <span className="inline-block rounded-full border-2 border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 peer-checked:border-brand-600 peer-checked:bg-brand-50 peer-checked:text-brand-900">Any time</span>
          </label>
        </div>
      </fieldset>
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
