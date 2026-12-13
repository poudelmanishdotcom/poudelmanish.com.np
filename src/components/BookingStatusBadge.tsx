import { BOOKING_STATUS, type BookingStatus } from '@/lib/types';

const TONES = {
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
  blue: 'bg-brand-50 text-brand-700 ring-brand-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
};

export default function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const s = BOOKING_STATUS[status] ?? BOOKING_STATUS.pending_payment;
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${TONES[s.tone]}`}>{s.label}</span>;
}
