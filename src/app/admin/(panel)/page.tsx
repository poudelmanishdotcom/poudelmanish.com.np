import Link from 'next/link';
import { BookOpenText, FileDown, Inbox, ListChecks, Newspaper, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';
import type { Message } from '@/lib/types';

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const c = (t: string) => db.from(t).select('id', { count: 'exact', head: true });
  const [notes, questions, posts, resources, unread, msgs, drafts] = await Promise.all([
    c('notes'), c('questions'), c('posts'), c('resources'),
    db.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
    db.from('messages').select('*').order('created_at', { ascending: false }).limit(5),
    db.from('notes').select('id,title,status,updated_at').eq('status', 'draft').order('updated_at', { ascending: false }).limit(5),
  ]);

  const cards = [
    { href: '/admin/notes', label: 'Notes', n: notes.count, icon: BookOpenText },
    { href: '/admin/questions', label: 'Questions', n: questions.count, icon: ListChecks },
    { href: '/admin/blog', label: 'Blog posts', n: posts.count, icon: Newspaper },
    { href: '/admin/downloads', label: 'PDFs', n: resources.count, icon: FileDown },
  ];

  return (
    <>
      <AdminTitle title="Namaste! 👋" text="What would you like to do today?" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ['/admin/notes/new', 'Add a note'], ['/admin/questions/new', 'Add a question'],
          ['/admin/blog/new', 'Write a blog post'], ['/admin/downloads', 'Upload a PDF'],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/40 px-5 py-4 font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-800 text-white"><Plus className="h-5 w-5" /></span>{label}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ href, label, n, icon: Icon }) => (
          <Link key={href} href={href} className="card flex items-center gap-4 p-5 hover:shadow-lift">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-900 text-gold-300"><Icon className="h-5 w-5" /></span>
            <span><span className="block font-display text-2xl font-semibold text-brand-900">{n ?? 0}</span><span className="text-sm text-slate-500">{label}</span></span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-900"><Inbox className="h-5 w-5 text-gold-600" />Student questions</h2>
            {(unread.count ?? 0) > 0 && <span className="chip-gold">{unread.count} new</span>}
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {((msgs.data as Message[]) ?? []).map((m) => (
              <li key={m.id} className="py-3">
                <Link href="/admin/inbox" className="block">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">{!m.is_read && <span className="h-2 w-2 rounded-full bg-gold-500" />}{m.name}<span className="font-normal text-slate-400">· {formatDate(m.created_at)}</span></p>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-600">{m.question}</p>
                </Link>
              </li>
            ))}
            {!msgs.data?.length && <li className="py-3 text-sm text-slate-500">No questions yet. They appear here when students use the “Ask a question” form.</li>}
          </ul>
        </section>
        <section className="card p-6">
          <h2 className="font-sans text-lg font-semibold text-brand-900">Unfinished drafts</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {(drafts.data ?? []).map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                <Link href={`/admin/notes/${d.id}`} className="text-sm font-medium text-brand-800 hover:underline">{d.title}</Link>
                <StatusBadge status={d.status} />
              </li>
            ))}
            {!drafts.data?.length && <li className="py-3 text-sm text-slate-500">No drafts. Everything is published. 🎉</li>}
          </ul>
        </section>
      </div>
    </>
  );
}
