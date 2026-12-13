'use client';

import { useState } from 'react';
import { Loader2, MailCheck } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';

export default function ForgotForm() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setError('');
    const email = String(new FormData(e.currentTarget).get('email')).trim();
    const { error } = await browserClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/account/update-password`,
    });
    setBusy(false);
    if (error) setError(error.message); else setSent(true);
  };
  if (sent) {
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto h-12 w-12 text-brand-600" />
        <p className="mt-3 text-sm text-slate-600">If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.</p>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label htmlFor="email" className="label">Your email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">{busy && <Loader2 className="h-4 w-4 animate-spin" />}Send reset link</button>
    </form>
  );
}
