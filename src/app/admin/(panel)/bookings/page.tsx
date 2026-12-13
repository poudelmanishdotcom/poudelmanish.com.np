import { CalendarDays, Image as ImageIcon, Mail, MessageCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import AdminTitle from '@/components/admin/AdminTitle';
import BookingManager from '@/components/admin/BookingManager';
import DeleteButton from '@/components/admin/DeleteButton';
import Flash from '@/components/admin/Flash';
import BookingStatusBadge from '@/components/BookingStatusBadge';
import { requireAdmin } from '@/lib/admin';
import { deleteBooking } from '@/lib/actions/admin';
import { formatDate, formatDateTime, formatNpr } from '@/lib/format';
import { BOOKING_STATUS, type Booking, type BookingStatus, type Profile } from '@/lib/types';

const TABS: { key: string; label: string; statuses: BookingStatus[] }[] = [
  { key: 'review', label: 'Check payment', statuses: ['payment_submitted'] },
  { key: 'waiting', label: 'Waiting for payment', statuses: ['pending_payment'] },
  { key: 'upcoming', label: 'Confirmed', statuses: ['confirmed'] },
  { key: 'done', label: 'Completed / cancelled', statuses: ['completed', 'cancelled'] },
];

const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 && d.startsWith('9') ? `977${d}` : d;
};

export default async function AdminBookings({ searchParams }: { searchParams: Promise<{ tab?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const tab = TABS.find((t) => t.key === sp.tab) ?? TABS[0];

  const { data: all } = await db.from('bookings').select('id,status');
  const counts = Object.fromEntries(TABS.map((t) => [t.key, (all ?? []).filter((b) => t.statuses.includes(b.status as BookingStatus)).length]));

  const { data } = await db.from('bookings').select('*').in('status', tab.statuses)
    .order(tab.key === 'upcoming' ? 'scheduled_at' : 'created_at', { ascending: tab.key === 'upcoming', nullsFirst: false }).limit(100);
  const bookings = (data ?? []) as Booking[];

  const userIds = [...new Set(bookings.map((b) => b.user_id))];
  const { data: people } = userIds.length ? await db.from('profiles').select('*').in('id', userIds) : { data: [] };
  const person = new Map((people as Profile[] ?? []).map((p) => [p.id, p]));

  const paths = bookings.map((b) => b.payment_screenshot).filter(Boolean);
  const { data: signed } = paths.length ? await db.storage.from('payments').createSignedUrls(paths, 3600) : { data: [] };
  const shot = new Map((signed ?? []).map((s) => [s.path, s.signedUrl]));

  return (
    <>
      <AdminTitle title="Bookings & payments" text="Students book a class, pay by eSewa / Khalti / bank and upload a screenshot. Check it, then set the status to Confirmed." />
      <Flash deleted={sp.deleted} />
      <div className="mb-5 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Link key={t.key} href={`/admin/bookings?tab=${t.key}`}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium ${t.key === tab.key ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-200 text-slate-700 hover:border-brand-300'}`}>
            {t.label}
            <span className={`rounded-full px-1.5 text-xs ${t.key === tab.key ? 'bg-white/20' : t.key === 'review' && counts[t.key] ? 'bg-accent-500 text-white' : 'bg-slate-100'}`}>{counts[t.key]}</span>
          </Link>
        ))}
      </div>

      <div className="space-y-4">
        {bookings.map((b) => {
          const p = person.get(b.user_id);
          const url = b.payment_screenshot ? shot.get(b.payment_screenshot) : null;
          return (
            <article key={b.id} className="card grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1.1fr]">
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-sans text-lg font-semibold text-brand-900">{b.plan_title || 'Class'}</h2>
                  <BookingStatusBadge status={b.status} />
                  <span className="ml-auto text-lg font-bold">{formatNpr(b.amount)}</span>
                </div>
                <div className="rounded-xl bg-slate-50 p-3 text-sm">
                  <p className="font-semibold text-slate-900">{p?.full_name || 'Student'} <span className="font-normal text-slate-500">· {p?.grade}{p?.school && `, ${p.school}`}</span></p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p?.phone && <a href={`tel:${p.phone}`} className="btn-ghost px-2.5 py-1 text-xs"><Phone className="h-3.5 w-3.5" />{p.phone}</a>}
                    {p?.phone && <a href={`https://wa.me/${waNumber(p.phone)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost px-2.5 py-1 text-xs text-emerald-700"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>}
                    {p?.email && <a href={`mailto:${p.email}`} className="btn-ghost px-2.5 py-1 text-xs"><Mail className="h-3.5 w-3.5" />{p.email}</a>}
                  </div>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                  <dt className="text-slate-500">Requested</dt><dd>{formatDate(b.created_at)}</dd>
                  {(b.preferred_date || b.preferred_time) && <><dt className="text-slate-500">Prefers</dt><dd className="flex items-center gap-1"><CalendarDays className="h-4 w-4 text-slate-400" />{b.preferred_date && formatDate(b.preferred_date)} {b.preferred_time}</dd></>}
                  {b.scheduled_at && <><dt className="text-slate-500">Scheduled</dt><dd className="font-semibold">{formatDateTime(b.scheduled_at)}</dd></>}
                  {b.topic && <><dt className="text-slate-500">Topic</dt><dd>{b.topic}</dd></>}
                  {b.message && <><dt className="text-slate-500">Message</dt><dd className="whitespace-pre-line">{b.message}</dd></>}
                  {b.payment_method && <><dt className="text-slate-500">Paid via</dt><dd>{b.payment_method}{b.payment_ref && <> · ref <code className="rounded bg-slate-100 px-1">{b.payment_ref}</code></>}</dd></>}
                </dl>
                {url && (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="block w-fit">
                    <img src={url} alt="Payment screenshot" className="max-h-56 rounded-xl border border-slate-200 object-contain" />
                    <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-brand-700"><ImageIcon className="h-3.5 w-3.5" />Open full screenshot</span>
                  </a>
                )}
              </div>
              <div className="border-t border-slate-100 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
                <BookingManager booking={b} />
                <div className="mt-4 flex justify-end"><DeleteButton action={deleteBooking} id={b.id} what="this booking" small /></div>
              </div>
            </article>
          );
        })}
        {!bookings.length && <p className="card p-10 text-center text-slate-500">Nothing in “{tab.label}”.</p>}
      </div>
      <p className="mt-6 text-xs text-slate-500">Statuses: {Object.values(BOOKING_STATUS).map((s) => s.label).join(' → ')}. Confirming a plan that includes premium days unlocks premium for that student automatically.</p>
    </>
  );
}
