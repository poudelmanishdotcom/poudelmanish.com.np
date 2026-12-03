'use client';

import { useActionState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { sendQuestion, type AskState } from '@/lib/actions/public';
import { UNITS } from '@/lib/types';

export default function AskForm() {
  const [state, action, pending] = useActionState<AskState, FormData>(sendQuestion, null);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-emerald-200 bg-emerald-50 p-10 text-center" role="status">
        <CheckCircle2 className="h-12 w-12 text-emerald-600" />
        <p className="mt-4 text-lg font-semibold text-emerald-900">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="name" className="label">Your name *</label>
        <input id="name" name="name" required maxLength={120} className="input" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="grade" className="label">Class</label>
        <select id="grade" name="grade" className="input" defaultValue="Class 12">
          <option>Class 12</option><option>Class 11</option><option>Entrance preparation</option><option>Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="unit" className="label">Topic</label>
        <select id="unit" name="unit" className="input">
          {UNITS.map((u) => <option key={u}>{u}</option>)}
          <option>Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="school" className="label">School / college</label>
        <input id="school" name="school" maxLength={160} className="input" />
      </div>
      <div>
        <label htmlFor="contact" className="label">Phone or email for reply</label>
        <input id="contact" name="contact" maxLength={160} className="input" placeholder="98XXXXXXXX or you@email.com" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="question" className="label">Your question *</label>
        <textarea id="question" name="question" required minLength={5} maxLength={4000} rows={5} className="input" placeholder="e.g. Why doesn't stopping potential depend on intensity?" />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state && !state.ok && <p role="alert" className="text-sm font-medium text-red-700 sm:col-span-2">{state.message}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="btn-primary px-6 py-3">
          <Send className="h-4 w-4" />{pending ? 'Sending…' : 'Send question'}
        </button>
      </div>
    </form>
  );
}
