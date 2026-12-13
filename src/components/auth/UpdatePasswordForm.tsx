'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';
import { PasswordInput } from './LoginForm';

export default function UpdatePasswordForm() {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const pw = String(f.get('password')); const again = String(f.get('again'));
    if (pw !== again) return setMsg({ ok: false, text: 'The two passwords do not match.' });
    setBusy(true);
    const { error } = await browserClient().auth.updateUser({ password: pw });
    setBusy(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: 'Password changed. You can use it next time you log in.' });
  };
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div><label htmlFor="password" className="label">New password</label><PasswordInput autoComplete="new-password" minLength={8} /></div>
      <div><label htmlFor="again" className="label">Type it again</label><PasswordInput id="again" name="again" autoComplete="new-password" minLength={8} /></div>
      {msg && <p role="status" className={`rounded-lg px-3 py-2 text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700'}`}>{msg.text}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save new password</button>
    </form>
  );
}
