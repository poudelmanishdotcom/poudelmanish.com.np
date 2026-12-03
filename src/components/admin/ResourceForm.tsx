'use client';

import { useActionState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { useFormStatus } from 'react-dom';
import { saveResource, type FormState } from '@/lib/actions/admin';
import { UNITS } from '@/lib/types';
import FileUpload from './FileUpload';

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}Publish PDF</button>;
}

export default function ResourceForm() {
  const [state, action] = useActionState<FormState, FormData>(saveResource, null);
  return (
    <form action={action} className="card space-y-4 p-5 sm:p-6">
      <h2 className="font-sans text-base font-semibold text-brand-900">Upload a new PDF</h2>
      <FileUpload name="file_url" label="PDF file *" hint="Up to 25 MB." />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="r-title" className="label">Title *</label>
          <input id="r-title" name="title" required className="input" placeholder="e.g. Modern Physics — complete notes" />
        </div>
        <div>
          <label htmlFor="r-unit" className="label">Unit</label>
          <select id="r-unit" name="unit" className="input"><option value="">—</option>{UNITS.map((u) => <option key={u}>{u}</option>)}</select>
        </div>
      </div>
      <div>
        <label htmlFor="r-desc" className="label">Short description</label>
        <input id="r-desc" name="description" className="input" />
      </div>
      <input type="hidden" name="grade" value="12" />
      {state && !state.ok && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
      <Submit />
    </form>
  );
}
