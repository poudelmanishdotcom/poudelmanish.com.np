'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Loader2, MailCheck, UserPlus } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';
import { safeNext } from '@/lib/format';
import { PasswordInput } from './LoginForm';

export default function SignupForm() {
  const params = useSearchParams();
  const next = safeNext(params.get('next'));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState('');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')).trim();
    const { data, error } = await browserClient().auth.signUp({
      email,
      password: String(f.get('password')),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        data: {
          full_name: String(f.get('full_name')).trim(),
          phone: String(f.get('phone')).trim(),
          grade: String(f.get('grade')),
          school: String(f.get('school')).trim(),
        },
      },
    });
    setBusy(false);
    if (error) {
      setError(error.message.includes('already registered') ? 'An account with this email already exists. Please log in instead.' : error.message);
      return;
    }
    if (data.session) window.location.assign(next);
    else setSentTo(email);
  };

  if (sentTo) {
    return (
      <div className="text-center" role="status">
        <MailCheck className="mx-auto h-12 w-12 text-brand-600" />
        <p className="mt-4 font-semibold text-brand-900">Check your email</p>
        <p className="mt-2 text-sm text-slate-600">We sent a link to <strong>{sentTo}</strong>. Click it to activate your account. Look in the spam folder if you can&apos;t see it.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="full_name" className="label">Full name</label>
        <input id="full_name" name="full_name" required maxLength={120} autoComplete="name" className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" />
      </div>
      <div>
        <label htmlFor="phone" className="label">Phone</label>
        <input id="phone" name="phone" type="tel" maxLength={20} autoComplete="tel" className="input" placeholder="98XXXXXXXX" />
      </div>
      <div>
        <label htmlFor="grade" className="label">Class</label>
        <select id="grade" name="grade" className="input" defaultValue="Class 12">
          <option>Class 11</option><option>Class 12</option><option>Entrance preparation</option><option>Other</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="school" className="label">School / college <span className="font-normal text-slate-400">(optional)</span></label>
        <input id="school" name="school" maxLength={160} className="input" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="password" className="label">Create a password</label>
        <PasswordInput autoComplete="new-password" minLength={8} />
        <p className="hint">At least 8 characters.</p>
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary py-3 sm:col-span-2">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />} Create free account
      </button>
    </form>
  );
}
