import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Bookmark, BookOpenText, CalendarClock, Crown, ListChecks, LogOut, Timer, Video } from 'lucide-react';
import BookingStatusBadge from '@/components/BookingStatusBadge';
import ProfileForm from '@/components/account/ProfileForm';
import { getNotes } from '@/lib/content';
import { cancelBooking, signOutStudent } from '@/lib/actions/student';
import { formatDate, formatDateTime, formatNpr } from '@/lib/format';
import { isPremium, requireStudent } from '@/lib/user';
import type { Booking } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My dashboard', robots: { index: false } };

type AttemptRow = { id: number; score: number; total_marks: number; correct: number; submitted_at: string | null; started_at: string; mock_tests: { title: string; slug: string } | null };

export default async function AccountPage() {
  const { db, profile } = await requireStudent('/account');
  const [notes, progress, bookmarks, practice, attempts, bookings] = await Promise.all([
    getNotes(),
    db.from('note_progress').select('note_slug, completed_at'),
    db.from('bookmarks').select('note_slug, created_at').order('created_at', { ascending: false }),
    db.from('question_attempts').select('correct'),
    db.from('mock_attempts').select('id, score, total_marks, correct, submitted_at, started_at, mock_tests(title, slug)').order('started_at', { ascending: false }).limit(20),
    db.from('bookings').select('*').order('created_at', { ascending: false }),
  ]);

  const doneSlugs = new Set((progress.data ?? []).map((p) => p.note_slug));
  const done = notes.filter((n) => doneSlugs.has(n.slug)).length;
  const pct = notes.length ? Math.round((done / notes.length) * 100) : 0;
  const answered = practice.data?.length ?? 0;
  const right = (practice.data ?? []).filter((r) => r.correct).length;
  const tests = ((attempts.data ?? []) as unknown as AttemptRow[]).filter((a) => a.submitted_at);
  const best = tests.reduce((m, a) => Math.max(m, a.total_marks ? (a.score / a.total_marks) * 100 : 0), 0);
  const myBookings = (bookings.data ?? []) as Booking[];
  const nextUp = notes.filter((n) => !doneSlugs.has(n.slug)).slice(0, 3);
  const saved = (bookmarks.data ?? []).map((b) => notes.find((n) => n.slug === b.note_slug)).filter(Boolean);
  const premium = isPremium(profile);
  const firstName = profile.full_name.split(' ')[0] || 'there';

  const stats = [
    { icon: BookOpenText, label: 'Chapters completed', value: `${done} / ${notes.length}`, bar: pct },
    { icon: ListChecks, label: 'Practice accuracy', value: answered ? `${Math.round((right / answered) * 100)}%` : '—', sub: `${answered} questions answered` },
    { icon: Timer, label: 'Mock tests taken', value: String(tests.length), sub: tests.length ? `Best: ${Math.round(best)}%` : 'Try your first test' },
    { icon: CalendarClock, label: 'Sessions booked', value: String(myBookings.filter((b) => b.status !== 'cancelled').length), sub: 'Classes & one-to-one' },
  ];

  return (
    <div className="bg-surface">
      <section className="border-b border-slate-200 bg-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-6 py-10">
          <div>
            <p className="eyebrow"><span className="h-px w-6 bg-accent-500" />My dashboard</p>
            <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Namaste, {firstName}!</h1>
            <p className="mt-1 text-slate-600">{profile.grade}{profile.school ? ` · ${profile.school}` : ''}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {premium ? (
              <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-accent-500 to-accent-400 px-4 py-2 text-sm font-semibold text-white shadow-sm">
                <Crown className="h-4 w-4" /> Premium until {formatDate(profile.premium_until)}
              </span>
            ) : (
              <Link href="/classes" className="btn-accent"><Crown className="h-4 w-4" />Unlock premium</Link>
            )}
            <form action={signOutStudent}><button className="btn-outline"><LogOut className="h-4 w-4" />Log out</button></form>
          </div>
        </div>
      </section>

      <div className="container-x space-y-8 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(({ icon: Icon, label, value, sub, bar }) => (
            <div key={label} className="card p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600"><Icon className="h-5 w-5" /></span>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold text-brand-900">{value}</p>
              {bar !== undefined ? (
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-accent-500" style={{ width: `${bar}%` }} /></div>
              ) : <p className="mt-1 text-xs text-slate-500">{sub}</p>}
            </div>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-8">
            <section className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-sans text-lg font-semibold text-brand-900">My classes & sessions</h2>
                <Link href="/classes" className="text-sm font-semibold text-brand-600 hover:underline">Book a session</Link>
              </div>
              <ul className="mt-4 space-y-3">
                {myBookings.map((b) => (
                  <li key={b.id} className="rounded-xl border border-slate-200 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-brand-900">{b.plan_title}</p>
                      <BookingStatusBadge status={b.status} />
                    </div>
                    <p className="mt-1 text-sm text-slate-600">
                      {formatNpr(b.amount)}
                      {b.scheduled_at ? ` · ${formatDateTime(b.scheduled_at)}` : b.preferred_date ? ` · Preferred ${formatDate(b.preferred_date)} ${b.preferred_time}` : ''}
                      {b.topic ? ` · ${b.topic}` : ''}
                    </p>
                    {b.admin_note && <p className="mt-2 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-900">Note from teacher: {b.admin_note}</p>}
                    <div className="mt-3 flex flex-wrap gap-2">
                      {b.status === 'confirmed' && b.meeting_link && (
                        <a href={b.meeting_link} target="_blank" rel="noopener noreferrer" className="btn-primary py-2"><Video className="h-4 w-4" />Join class</a>
                      )}
                      {b.status === 'pending_payment' && <Link href={`/book/${b.id}/pay`} className="btn-accent py-2">Pay & upload screenshot</Link>}
                      {(b.status === 'pending_payment' || b.status === 'payment_submitted') && (
                        <form action={cancelBooking}><input type="hidden" name="id" value={b.id} /><button className="btn-ghost py-2 text-slate-500">Cancel request</button></form>
                      )}
                    </div>
                  </li>
                ))}
                {!myBookings.length && <li className="text-sm text-slate-500">No bookings yet. <Link href="/classes" className="font-semibold text-brand-600">See classes & one-to-one sessions →</Link></li>}
              </ul>
            </section>

            <section className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-sans text-lg font-semibold text-brand-900">Mock test history</h2>
                <Link href="/mock-tests" className="text-sm font-semibold text-brand-600 hover:underline">All tests</Link>
              </div>
              <ul className="mt-4 divide-y divide-slate-100">
                {tests.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="font-medium text-brand-900">{a.mock_tests?.title}</p>
                      <p className="text-xs text-slate-500">{formatDateTime(a.submitted_at)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-display text-lg font-semibold text-brand-900">{Number(a.score)} / {Number(a.total_marks)}</span>
                      {a.mock_tests && <Link href={`/mock-tests/${a.mock_tests.slug}/result/${a.id}`} className="btn-outline py-1.5">Review</Link>}
                    </div>
                  </li>
                ))}
                {!tests.length && <li className="py-2 text-sm text-slate-500">You haven&apos;t taken a test yet.</li>}
              </ul>
            </section>
          </div>

          <div className="space-y-8">
            <section className="card p-6">
              <h2 className="font-sans text-lg font-semibold text-brand-900">Continue learning</h2>
              <ul className="mt-4 space-y-2">
                {nextUp.map((n) => (
                  <li key={n.slug}>
                    <Link href={`/notes/${n.slug}`} className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-3 hover:border-brand-300">
                      <span className="text-sm font-medium text-slate-800 group-hover:text-brand-700">{n.title.split(':')[0]}</span>
                      <ArrowRight className="h-4 w-4 text-brand-400" />
                    </Link>
                  </li>
                ))}
                {!nextUp.length && <li className="text-sm text-emerald-700">You&apos;ve completed every chapter. Brilliant! 🎉</li>}
              </ul>
              {saved.length > 0 && (
                <>
                  <h3 className="mt-6 flex items-center gap-2 font-sans text-sm font-semibold text-slate-700"><Bookmark className="h-4 w-4 text-accent-500" />Bookmarked</h3>
                  <ul className="mt-2 space-y-1.5">
                    {saved.map((n) => <li key={n!.slug}><Link href={`/notes/${n!.slug}`} className="text-sm text-brand-600 hover:underline">{n!.title.split(':')[0]}</Link></li>)}
                  </ul>
                </>
              )}
            </section>

            <section className="card p-6">
              <h2 className="font-sans text-lg font-semibold text-brand-900">My profile</h2>
              <p className="mb-4 text-sm text-slate-500">{profile.email}</p>
              <ProfileForm p={profile} />
              <Link href="/account/update-password" className="mt-4 inline-block text-sm font-semibold text-brand-600 hover:underline">Change password</Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
