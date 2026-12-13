'use client';

import { useActionState, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { CheckCircle2, ImageUp, Loader2, Send } from 'lucide-react';
import { submitPayment, type StudentState } from '@/lib/actions/student';
import { browserClient } from '@/lib/supabase/browser';

function Submit({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending || disabled} className="btn-accent w-full py-3.5 text-base">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}Submit payment</button>;
}

export default function PaymentForm({ bookingId, userId, methods }: { bookingId: number; userId: string; methods: string[] }) {
  const [state, action] = useActionState<StudentState, FormData>(submitPayment, null);
  const [path, setPath] = useState('');
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const upload = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') return setErr('Please choose a photo or screenshot.');
    if (file.size > 8 * 1024 * 1024) return setErr('That file is too large (max 8 MB).');
    setBusy(true); setErr('');
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const p = `${userId}/booking-${bookingId}-${Date.now()}.${ext}`;
    const { error } = await browserClient().storage.from('payments').upload(p, file, { contentType: file.type });
    setBusy(false);
    if (error) return setErr('Upload failed. Please try again.');
    setPath(p);
    setPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : '');
  };

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="id" value={bookingId} />
      <input type="hidden" name="payment_screenshot" value={path} />
      <div>
        <label htmlFor="payment_method" className="label">I paid with</label>
        <select id="payment_method" name="payment_method" className="input">{methods.map((m) => <option key={m}>{m}</option>)}</select>
      </div>
      <div>
        <span className="label">Payment screenshot</span>
        <button type="button" onClick={() => input.current?.click()} disabled={busy}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-4 py-6 text-sm transition ${path ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-300 text-slate-600 hover:border-brand-300 hover:bg-brand-50'}`}>
          {busy ? <Loader2 className="h-6 w-6 animate-spin" /> : path ? <CheckCircle2 className="h-6 w-6" /> : <ImageUp className="h-6 w-6 text-brand-600" />}
          <span className="font-medium">{busy ? 'Uploading…' : path ? 'Screenshot uploaded — tap to change' : 'Tap to upload the screenshot'}</span>
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {preview && <img src={preview} alt="Your payment screenshot" className="mt-3 max-h-64 rounded-xl border border-slate-200" />}
        <input ref={input} type="file" accept="image/*,application/pdf" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
        {err && <p className="mt-1 text-sm text-red-700">{err}</p>}
      </div>
      <div>
        <label htmlFor="payment_ref" className="label">Transaction ID <span className="font-normal text-slate-400">(optional if you uploaded a screenshot)</span></label>
        <input id="payment_ref" name="payment_ref" maxLength={100} className="input" />
      </div>
      {state && !state.ok && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.message}</p>}
      <Submit disabled={busy} />
    </form>
  );
}
