'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { updateProfile, type StudentState } from '@/lib/actions/student';
import type { Profile } from '@/lib/types';

function Save() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending && <Loader2 className="h-4 w-4 animate-spin" />}Save</button>;
}

export default function ProfileForm({ p }: { p: Profile }) {
  const [state, action] = useActionState<StudentState, FormData>(updateProfile, null);
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className="label" htmlFor="full_name">Full name</label><input id="full_name" name="full_name" required className="input" defaultValue={p.full_name} /></div>
      <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" className="input" defaultValue={p.phone} /></div>
      <div>
        <label className="label" htmlFor="grade">Class</label>
        <select id="grade" name="grade" className="input" defaultValue={p.grade}>
          <option>Class 11</option><option>Class 12</option><option>Entrance preparation</option><option>Other</option>
        </select>
      </div>
      <div className="sm:col-span-2"><label className="label" htmlFor="school">School / college</label><input id="school" name="school" className="input" defaultValue={p.school} /></div>
      <div className="flex items-center gap-3 sm:col-span-2">
        <Save />
        {state && <span role="status" className={`text-sm font-medium ${state.ok ? 'text-emerald-700' : 'text-red-700'}`}>{state.message}</span>}
      </div>
    </form>
  );
}
