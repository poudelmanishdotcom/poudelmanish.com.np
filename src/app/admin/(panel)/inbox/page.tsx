import { Mail, MessageCircle, Phone } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import { requireAdmin } from '@/lib/admin';
import { deleteMessage, toggleRead } from '@/lib/actions/admin';
import { formatDate } from '@/lib/format';
import type { Message } from '@/lib/types';

function ReplyLinks({ contact, name }: { contact: string; name: string }) {
  const c = contact.trim();
  if (!c) return <span className="text-xs text-slate-400">No contact given</span>;
  if (c.includes('@')) return <a href={`mailto:${c}?subject=${encodeURIComponent('Reply to your physics question')}`} className="btn-outline py-1.5"><Mail className="h-4 w-4" />Reply by email</a>;
  const digits = c.replace(/\D/g, '');
  const wa = digits.length === 10 ? `977${digits}` : digits;
  return (
    <span className="flex flex-wrap gap-2">
      <a href={`https://wa.me/${wa}?text=${encodeURIComponent(`Namaste ${name}, about your physics question: `)}`} target="_blank" rel="noopener noreferrer" className="btn-outline py-1.5"><MessageCircle className="h-4 w-4" />WhatsApp</a>
      <a href={`tel:${c}`} className="btn-outline py-1.5"><Phone className="h-4 w-4" />Call</a>
    </span>
  );
}

export default async function Inbox() {
  const { db } = await requireAdmin();
  const { data } = await db.from('messages').select('*').order('created_at', { ascending: false }).limit(200);
  const msgs = (data as Message[]) ?? [];
  return (
    <>
      <AdminTitle title="Student questions" text="Sent from the “Ask a question” form on the website." />
      <ul className="space-y-4">
        {msgs.map((m) => (
          <li key={m.id} className={`card p-5 ${m.is_read ? '' : 'border-accent-300 ring-1 ring-accent-200'}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 font-semibold text-brand-900">{!m.is_read && <span className="chip-accent">New</span>}{m.name}</p>
                <p className="mt-0.5 text-xs text-slate-500">{[m.grade, m.unit, m.school].filter(Boolean).join(' · ')} · {formatDate(m.created_at)}</p>
              </div>
              <div className="flex items-center gap-1">
                <form action={toggleRead}>
                  <input type="hidden" name="id" value={m.id} />
                  <input type="hidden" name="is_read" value={String(!m.is_read)} />
                  <button className="btn-ghost px-3 py-1.5 text-xs">{m.is_read ? 'Mark as new' : 'Mark as done'}</button>
                </form>
                <DeleteButton action={deleteMessage} id={m.id} what="this message" small />
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-slate-800">{m.question}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4 text-sm">
              <span className="text-slate-500">{m.contact}</span>
              <ReplyLinks contact={m.contact} name={m.name} />
            </div>
          </li>
        ))}
        {!msgs.length && <li className="card p-10 text-center text-slate-500">No questions yet.</li>}
      </ul>
    </>
  );
}
