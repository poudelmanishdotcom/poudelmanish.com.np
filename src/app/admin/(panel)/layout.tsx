import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import AdminNav from '@/components/admin/AdminNav';
import { LogoMark } from '@/components/Logo';
import { requireAdmin } from '@/lib/admin';
import { signOut } from '@/lib/actions/admin';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { db, user } = await requireAdmin();
  const [{ count }, { count: toReview }, { count: toMark }] = await Promise.all([
    db.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
    db.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'payment_submitted'),
    db.from('mock_attempts').select('id', { count: 'exact', head: true }).gt('written_total', 0).not('submitted_at', 'is', null).is('marked_at', null),
  ]);

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-slate-200 bg-surface px-4 py-4 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-b-0 lg:px-5 lg:py-6">
        <div className="flex items-center justify-between lg:block">
          <Link href="/admin" className="flex items-center gap-3">
            <LogoMark className="h-9 w-9" />
            <span className="leading-tight"><span className="block font-display font-semibold text-brand-900">Admin</span><span className="block text-xs text-slate-500">Manage your website</span></span>
          </Link>
          <div className="flex gap-1 lg:hidden">
            <Link href="/" target="_blank" className="btn-ghost px-3"><ExternalLink className="h-4 w-4" /></Link>
            <form action={signOut}><button className="btn-ghost px-3" aria-label="Log out"><LogOut className="h-4 w-4" /></button></form>
          </div>
        </div>
        <div className="mt-4 lg:mt-8"><AdminNav unread={count ?? 0} toReview={toReview ?? 0} toMark={toMark ?? 0} /></div>
        <div className="mt-8 hidden space-y-1 border-t border-slate-200 pt-5 lg:block">
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-white"><ExternalLink className="h-[18px] w-[18px]" />View website</Link>
          <form action={signOut}>
            <button className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-white"><LogOut className="h-[18px] w-[18px]" />Log out</button>
          </form>
          <p className="truncate px-3.5 pt-2 text-xs text-slate-400">{user.email}</p>
        </div>
      </aside>
      <main className="min-w-0 bg-white px-4 py-6 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
