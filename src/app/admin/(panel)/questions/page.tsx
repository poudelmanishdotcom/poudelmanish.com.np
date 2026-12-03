import Link from 'next/link';
import { Pencil, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { QUESTION_TYPES } from '@/lib/types';

export default async function AdminQuestions({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string; type?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  let query = db.from('questions').select('id,type,marks,title,question,status,note_slug').order('sort_order').order('id');
  if (sp.type) query = query.eq('type', sp.type);
  const [{ data }, { data: notes }] = await Promise.all([query, db.from('notes').select('slug,title')]);
  const chapter = (s: string | null) => notes?.find((n) => n.slug === s)?.title.split(':')[0] ?? 'General';

  return (
    <>
      <AdminTitle title="Questions" text="Practice questions and quiz MCQs.">
        <Link href="/admin/questions/new" className="btn-primary"><Plus className="h-4 w-4" />Add a question</Link>
      </AdminTitle>
      <Flash saved={sp.saved} deleted={sp.deleted} />
      <div className="mb-4 flex flex-wrap gap-2">
        {['', ...QUESTION_TYPES].map((t) => (
          <Link key={t} href={t ? `/admin/questions?type=${t}` : '/admin/questions'}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${(sp.type ?? '') === t ? 'border-brand-800 bg-brand-800 text-white' : 'border-slate-200 text-slate-700 hover:border-brand-300'}`}>
            {t || 'All'}
          </Link>
        ))}
      </div>
      <div className="card overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {(data ?? []).map((q) => (
            <li key={q.id}>
              <Link href={`/admin/questions/${q.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-slate-50">
                <span className="chip w-24 justify-center">{q.type}</span>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-1 font-medium text-brand-900">{q.title || q.question}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{chapter(q.note_slug)} · {Number(q.marks)} marks</p>
                </div>
                <StatusBadge status={q.status} />
                <span className="btn-ghost px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
              </Link>
            </li>
          ))}
          {!data?.length && <li className="p-10 text-center text-slate-500">No questions here yet.</li>}
        </ul>
      </div>
    </>
  );
}
