import Link from 'next/link';
import { LogoMark } from '../Logo';

export default function SetupGuide() {
  const steps = [
    ['Create a free Supabase project', 'Go to supabase.com → New project. Pick the Mumbai/Singapore region (closest to Nepal).'],
    ['Create the database', 'In Supabase open SQL Editor → New query. Paste the file supabase/schema.sql. Change your-email@example.com to your email. Click Run. Then do the same with supabase/seed.sql to load your existing notes.'],
    ['Create your admin login', 'Authentication → Users → Add user → Create new user. Use the SAME email and a strong password. Tick “Auto confirm user”.'],
    ['Turn off public sign-ups', 'Authentication → Sign In / Providers → turn OFF “Allow new users to sign up”. Only you can log in.'],
    ['Add 2 keys to Vercel', 'Supabase → Project Settings → API. Copy Project URL and anon public key into Vercel → Settings → Environment Variables as NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY. Redeploy.'],
  ];
  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <div className="flex items-center gap-3"><LogoMark /><h1 className="text-2xl font-semibold">Admin panel — one-time setup</h1></div>
      <p className="mt-4 text-slate-600">
        The website is running in <strong>demo mode</strong> with built-in content. Connect the free database once (about 10 minutes)
        and you can add notes, questions, blog posts and PDFs from here without touching code.
      </p>
      <ol className="mt-8 space-y-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="card flex gap-4 p-5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-900 text-sm font-semibold text-gold-300">{i + 1}</span>
            <div><h2 className="font-sans text-base font-semibold text-brand-900">{t}</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">{d}</p></div>
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm text-slate-500">Full instructions with screenshots-level detail are in <code>README.md</code>. <Link href="/" className="font-semibold text-brand-700">← Back to website</Link></p>
    </div>
  );
}
