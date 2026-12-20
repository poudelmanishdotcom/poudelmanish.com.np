import { courseLabel, itemCourse } from '@/data/courses';
import Link from 'next/link';
import { Lock, Pencil, Plus, Users } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';

export default async function AdminMockTests({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const [{ data }, { data: links }, { data: attempts }] = await Promise.all([
    db.from('mock_tests').select('*').order('sort_order').order('id'),
    db.from('mock_test_questions').select('test_id'),
    db.from('mock_attempts').select('test_id').not('submitted_at', 'is', null),
  ]);
  const count = (rows: { test_id: number }[] | null, id: number) => rows?.filter((r) => r.test_id === id).length ?? 0;
  return (
    <>
      <AdminTitle title="Mock tests" text="Timed MCQ exams. Marks are checked on the server, so answers can't be peeked at.">
        <Link href="/admin/mock-tests/new" className="btn-primary"><Plus className="h-4 w-4" />Create a test</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {(data ?? []).map((t) => (
            <li key={t.id}>
              <Link href={`/admin/mock-tests/${t.id}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 hover:bg-slate-50">
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 font-medium text-brand-900">{t.title}{!t.is_free && <span className="chip-accent"><Lock className="h-3 w-3" />Premium</span>}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{courseLabel(itemCourse(t))} · {count(links, t.id)} questions{t.sections?.length > 1 ? ` · ${t.sections.length} groups` : ''} · {t.duration_minutes} min</p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm text-slate-600"><Users className="h-4 w-4" />{count(attempts, t.id)} taken</span>
                <StatusBadge status={t.status} />
                <span className="btn-ghost px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
              </Link>
            </li>
          ))}
          {!data?.length && <li className="p-10 text-center text-slate-500">No tests yet.</li>}
        </ul>
      </div>
    </>
  );
}
