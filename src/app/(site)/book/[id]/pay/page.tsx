import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Building2, Smartphone } from 'lucide-react';
import BookingStatusBadge from '@/components/BookingStatusBadge';
import PaymentForm from '@/components/booking/PaymentForm';
import { getSettings } from '@/lib/content';
import { formatDate, formatNpr } from '@/lib/format';
import { requireStudent } from '@/lib/user';
import type { Booking } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Payment', robots: { index: false } };

export default async function PayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db, user } = await requireStudent(`/book/${id}/pay`);
  const [{ data }, s] = await Promise.all([db.from('bookings').select('*').eq('id', Number(id)).maybeSingle(), getSettings()]);
  if (!data) notFound();
  const b = data as Booking;
  const methods = [s.esewa_id && 'eSewa', s.khalti_id && 'Khalti', s.bank_details && 'Bank transfer', 'Other'].filter(Boolean) as string[];

  return (
    <section className="container-x max-w-4xl py-12">
      <Link href="/account" className="text-sm font-medium text-brand-600">← My dashboard</Link>
      <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">Complete your payment</h1>
      <p className="mt-2 text-slate-600">Step 2 of 2 — pay, then upload the screenshot.</p>

      <div className="card mt-8 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <p className="font-semibold text-brand-900">{b.plan_title}</p>
          <p className="text-sm text-slate-500">{b.topic || 'Physics'}{b.preferred_date ? ` · from ${formatDate(b.preferred_date)}` : ''} · {b.preferred_time}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-semibold text-brand-900">{formatNpr(b.amount)}</p>
          <BookingStatusBadge status={b.status} />
        </div>
      </div>

      {b.status === 'pending_payment' ? (
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="card space-y-5 p-6">
            <h2 className="font-sans text-lg font-semibold text-brand-900">1. Pay {formatNpr(b.amount)}</h2>
            {s.payment_qr_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={s.payment_qr_url} alt="Payment QR code" className="mx-auto w-56 rounded-xl border border-slate-200 p-2" />
            )}
            <ul className="space-y-3 text-sm">
              {s.esewa_id && <li className="flex gap-3"><Smartphone className="h-5 w-5 shrink-0 text-[#60bb46]" /><span><strong>eSewa:</strong> {s.esewa_id}</span></li>}
              {s.khalti_id && <li className="flex gap-3"><Smartphone className="h-5 w-5 shrink-0 text-[#5c2d91]" /><span><strong>Khalti:</strong> {s.khalti_id}</span></li>}
              {s.bank_details && <li className="flex gap-3"><Building2 className="h-5 w-5 shrink-0 text-brand-600" /><span className="whitespace-pre-line"><strong>Bank:</strong> {s.bank_details}</span></li>}
            </ul>
            {!s.payment_qr_url && !s.esewa_id && !s.khalti_id && !s.bank_details && (
              <p className="rounded-lg bg-accent-50 p-3 text-sm text-accent-700">Payment details will be shared with you{s.whatsapp || s.phone ? ` — call or WhatsApp ${s.whatsapp || s.phone}` : ''}.</p>
            )}
            <p className="text-xs text-slate-500">Write booking <strong>#{b.id}</strong> in the payment remarks.</p>
            {s.payment_note && <p className="rounded-lg bg-brand-50 p-3 text-sm text-brand-900">{s.payment_note}</p>}
          </div>
          <div className="card p-6">
            <h2 className="mb-5 font-sans text-lg font-semibold text-brand-900">2. Upload proof</h2>
            <PaymentForm bookingId={b.id} userId={user.id} methods={methods} />
          </div>
        </div>
      ) : (
        <div className="card mt-6 p-8 text-center">
          <p className="text-slate-700">{b.status === 'payment_submitted' ? 'Thanks! Your payment is being checked. You will see the confirmation and class link in your dashboard.' : 'This booking is already processed.'}</p>
          <Link href="/account" className="btn-primary mt-5">Go to my dashboard</Link>
        </div>
      )}
    </section>
  );
}
