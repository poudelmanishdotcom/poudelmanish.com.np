import Link from 'next/link';
import { ArrowRight, BookOpenText, CalendarCheck, Inbox, ListChecks, PlayCircle, Plus, Timer, Users } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { formatDate } from '@/lib/format';
import type { Message } from '@/lib/types';

export default async function Dashboard() {
  const { db } = await requireAdmin();
  const c = (t: string) => db.from(t).select('id', { count: 'exact', head: true });
  const [notes, questions, videos, tests, students, toReview, unread, msgs, drafts] = await Promise.all([
    c('notes'), c('questions'), c('videos'), c('mock_tests'), c('profiles'),
    db.from('bookings').select('id', { count: 'exact', head: true }).eq('status', 'payment_submitted'),
    db.from('messages').select('id', { count: 'exact', head: true }).eq('is_read', false),
    db.from('messages').select('*').order('created_at', { ascending: false }).limit(5),
    db.from('notes').select('id,title,status,updated_at').eq('status', 'draft').order('updated_at', { ascending: false }).limit(5),
  ]);

  const cards = [
    { href: '/admin/notes', label: 'Notes', n: notes.count, icon: BookOpenText },
    { href: '/admin/questions', label: 'Questions', n: questions.count, icon: ListChecks },
    { href: '/admin/videos', label: 'Videos', n: videos.count, icon: PlayCircle },
    { href: '/admin/mock-tests', label: 'Mock tests', n: tests.count, icon: Timer },
    { href: '/admin/students', label: 'Students', n: students.count, icon: Users },
  ];

  return (
    <>
      <AdminTitle title="Namaste! 👋" text="What would you like to do today?" />

      {(toReview.count ?? 0) > 0 && (
        <Link href="/admin/bookings" className="mb-6 flex items-center gap-4 rounded-2xl bg-accent-500 px-5 py-4 font-semibold text-white shadow-lg shadow-accent-500/20 transition hover:bg-accent-600">
          <CalendarCheck className="h-6 w-6" />
          <span className="flex-1">{toReview.count} payment{toReview.count === 1 ? '' : 's'} waiting for you to check</span>
          <ArrowRight className="h-5 w-5" />
        </Link>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {[
          ['/admin/notes/new', 'Add a note'], ['/admin/videos/new', 'Add a video'], ['/admin/questions/new', 'Add a question'],
          ['/admin/mock-tests/new', 'Create a mock test'], ['/admin/blog/new', 'Write a blog post'], ['/admin/downloads', 'Upload a PDF'],
        ].map(([href, label]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/40 px-5 py-4 font-semibold text-brand-800 transition hover:border-brand-400 hover:bg-brand-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white"><Plus className="h-5 w-5" /></span>{label}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {cards.map(({ href, label, n, icon: Icon }) => (
          <Link key={href} href={href} className="card flex items-center gap-4 p-5 hover:shadow-lift">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
            <span><span className="block font-display text-2xl font-semibold text-brand-900">{n ?? 0}</span><span className="text-sm text-slate-500">{label}</span></span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold text-brand-900"><Inbox className="h-5 w-5 text-accent-600" />Student questions</h2>
            {(unread.count ?? 0) > 0 && <span className="chip-accent">{unread.count} new</span>}
          </div>
          <ul className="mt-4 divide-y divide-slate-100">
            {((msgs.data as Message[]) ?? []).map((m) => (
              <li key={m.id} className="py-3">
                <Link href="/admin/inbox" className="block">
                  <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">{!m.is_read && <span className="h-2 w-2 rounded-full bg-accent-500" />}{m.name}<span className="font-normal text-slate-400">· {formatDate(m.created_at)}</span></p>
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
