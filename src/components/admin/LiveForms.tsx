'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { Loader2, Save } from 'lucide-react';
import { saveClassLink, saveLiveClass, type FormState } from '@/lib/actions/admin';
import type { LiveClass } from '@/lib/types';
import { DAYS } from '@/lib/live';
import CourseSelect from './CourseSelect';

function Go({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}{label}</button>;
}

export function LiveClassForm({ c }: { c?: LiveClass }) {
  const [state, action] = useActionState<FormState, FormData>(saveLiveClass, null);
  return (
    <form action={action} key={c?.id ?? 'new'} className="card space-y-4 p-5">
      <h2 className="font-sans text-base font-semibold text-brand-900">{c ? 'Edit class' : 'Add a class to the timetable'}</h2>
      {c && <input type="hidden" name="id" value={c.id} />}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="l-day" className="label">Day</label>
          <select id="l-day" name="day" className="input" defaultValue={c?.day ?? 0}>{DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select>
        </div>
        <div>
          <label htmlFor="l-time" className="label">Start (Nepal time)</label>
          <input id="l-time" name="start_time" type="time" required className="input" defaultValue={c?.start_time ?? '06:30'} />
        </div>
        <div>
          <label htmlFor="l-min" className="label">Length (minutes)</label>
          <input id="l-min" name="minutes" type="number" min={10} max={300} className="input" defaultValue={c?.minutes ?? 60} />
        </div>
        <CourseSelect id="l-course" value={c?.course} />
      </div>
      <div>
        <label htmlFor="l-topic" className="label">Topic</label>
        <input id="l-topic" name="topic" required maxLength={200} className="input" defaultValue={c?.topic} placeholder="e.g. Kinematics: projectile numericals" />
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" name="hidden" defaultChecked={c?.status === 'draft'} className="h-4 w-4 accent-brand-600" />Hide from the website for now</label>
      <div className="flex flex-wrap items-center gap-3">
        <Go label={c ? 'Save changes' : 'Add class'} />
        {c && <Link href="/admin/live" className="btn-ghost">Cancel</Link>}
        {state && !state.ok && <span role="alert" className="text-sm font-medium text-red-700">{state.message}</span>}
      </div>
    </form>
  );
}

export function ClassLinkForm({ link }: { link: string }) {
  const [state, action] = useActionState<FormState, FormData>(saveClassLink, null);
  return (
    <form action={action} className="card space-y-3 p-5">
      <h2 className="font-sans text-base font-semibold text-brand-900">Class meeting link</h2>
      <p className="text-sm text-slate-600">Your Zoom or Google Meet link. Only logged-in students see it, through the “Join class” button.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label className="flex-1"><span className="sr-only">Meeting link</span><input name="live_class_link" type="url" className="input" defaultValue={link} placeholder="https://meet.google.com/abc-defg-hij" /></label>
        <Go label="Save link" />
      </div>
      {state && <p role="status" className={`text-sm font-medium ${state.ok ? 'text-emerald-700' : 'text-red-700'}`}>{state.message}</p>}
    </form>
  );
}
