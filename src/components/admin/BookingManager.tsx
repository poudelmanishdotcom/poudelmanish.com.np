'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, Save } from 'lucide-react';
import { updateBooking, type FormState } from '@/lib/actions/admin';
import { BOOKING_STATUS, type Booking, type BookingStatus } from '@/lib/types';

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="btn-primary">{pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}Save</button>;
}

/** Datetime-local value in Nepal time. */
function localValue(iso: string | null) {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 345 * 60_000);
  return d.toISOString().slice(0, 16);
}

export default function BookingManager({ booking }: { booking: Booking }) {
  const [state, action] = useActionState<FormState, FormData>(updateBooking, null);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="id" value={booking.id} />
      <div>
        <label htmlFor={`st-${booking.id}`} className="label">Status</label>
        <select id={`st-${booking.id}`} name="status" className="input" defaultValue={booking.status}>
          {(Object.keys(BOOKING_STATUS) as BookingStatus[]).map((s) => <option key={s} value={s}>{BOOKING_STATUS[s].label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`at-${booking.id}`} className="label">Class time (Nepal time)</label>
        <input id={`at-${booking.id}`} name="scheduled_at" type="datetime-local" className="input" defaultValue={localValue(booking.scheduled_at)} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`ml-${booking.id}`} className="label">Meeting link (Zoom / Google Meet)</label>
        <input id={`ml-${booking.id}`} name="meeting_link" className="input" defaultValue={booking.meeting_link} placeholder="https://meet.google.com/…" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`an-${booking.id}`} className="label">Note to student</label>
        <input id={`an-${booking.id}`} name="admin_note" className="input" defaultValue={booking.admin_note} placeholder="e.g. Payment received, see you Saturday!" />
      </div>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Submit />
        {state && <span role="status" className={`text-sm font-medium ${state.ok ? 'text-emerald-700' : 'text-red-700'}`}>{state.message}</span>}
      </div>
    </form>
  );
}
