'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import { Loader2, LogIn } from 'lucide-react';
import { LogoMark } from '@/components/Logo';
import { browserClient } from '@/lib/supabase/browser';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const notAdmin = params.get('error') === 'not-admin';
  const [error, setError] = useState(notAdmin ? 'This account is not on the admin list. Use your admin email, or add it to the admins table in Supabase.' : '');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    const db = browserClient();
    if (notAdmin) await db.auth.signOut();
    const { error } = await db.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) });
    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'Wrong email or password. Please try again.' : error.message);
      setBusy(false);
      return;
    }
    router.replace('/admin');
    router.refresh();
  };

  return (
    <form onSubmit={onSubmit} className="card w-full max-w-sm space-y-4 p-7">
      <div className="flex flex-col items-center text-center">
        <LogoMark className="h-12 w-12" />
        <h1 className="mt-4 text-2xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-500">Log in to manage your website</p>
      </div>
      <div>
        <label htmlFor="email" className="label">Email</label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="btn-primary w-full py-3">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />} Log in
      </button>
      <p className="text-center text-xs text-slate-500">Forgot your password? Reset it in Supabase → Authentication → Users.</p>
    </form>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <Suspense><LoginForm /></Suspense>
    </div>
  );
}
