import Link from 'next/link';
import { LogoMark } from '../Logo';
import { isSupabaseConfigured } from '@/lib/supabase/env';

/** Centred card used by login / sign-up / password pages. */
export default function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-surface">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(#bfdbfe_1px,transparent_1px)] [background-size:22px_22px] opacity-50" />
      <div className="container-x relative flex justify-center py-14 sm:py-20">
        <div className="card w-full max-w-md p-7 sm:p-9">
          <div className="flex flex-col items-center text-center">
            <LogoMark className="h-12 w-12" />
            <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
            {subtitle && <p className="mt-2 text-slate-600">{subtitle}</p>}
          </div>
          <div className="mt-7">
            {isSupabaseConfigured() ? children : (
              <p className="rounded-xl bg-accent-50 p-4 text-sm text-accent-700">
                Student accounts are not switched on yet. They start working once the database is connected (see README). <Link href="/" className="font-semibold underline">Back home</Link>
              </p>
            )}
          </div>
          {footer && <div className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-600">{footer}</div>}
        </div>
      </div>
    </section>
  );
}
