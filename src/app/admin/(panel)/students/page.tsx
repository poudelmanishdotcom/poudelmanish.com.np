import { Crown, MessageCircle, Search } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import { requireAdmin } from '@/lib/admin';
import { setPremium } from '@/lib/actions/admin';
import { formatDate } from '@/lib/format';
import type { Profile } from '@/lib/types';

export default async function AdminStudents({ searchParams }: { searchParams: Promise<{ q?: string; filter?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? '').trim().replace(/[%,()]/g, '');
  let query = db.from('profiles').select('*').order('created_at', { ascending: false }).limit(200);
  if (q) query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%,school.ilike.%${q}%`);
  if (sp.filter === 'premium') query = query.gt('premium_until', new Date().toISOString());
  const [{ data }, { count: total }] = await Promise.all([query, db.from('profiles').select('id', { count: 'exact', head: true })]);
  const students = (data ?? []) as Profile[];
  const now = Date.now();

  return (
    <>
      <AdminTitle title="Students" text={`${total ?? 0} registered. Give or remove premium by hand here (e.g. for cash payments).`} />
      <form className="mb-5 flex flex-wrap gap-2">
        <label className="relative min-w-64 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <span className="sr-only">Search</span>
          <input name="q" defaultValue={sp.q} className="input pl-9" placeholder="Search name, email, phone or school" />
        </label>
        <select name="filter" defaultValue={sp.filter ?? ''} className="input w-44" aria-label="Filter">
          <option value="">All students</option><option value="premium">Premium only</option>
        </select>
        <button className="btn-primary">Search</button>
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs tracking-wide text-slate-500 uppercase">
            <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Class / school</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Premium</th><th className="px-4 py-3 text-right">Change premium</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => {
              const premium = s.premium_until && new Date(s.premium_until).getTime() > now;
              return (
                <tr key={s.id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{s.full_name || '—'}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                    {s.phone && <a href={`https://wa.me/${s.phone.replace(/\D/g, '').replace(/^(9\d{9})$/, '977$1')}`} target="_blank" rel="noopener noreferrer" className="mt-0.5 inline-flex items-center gap-1 text-xs text-emerald-700 hover:underline"><MessageCircle className="h-3 w-3" />{s.phone}</a>}
                  </td>
                  <td className="px-4 py-3 text-slate-700">{s.grade}<p className="text-xs text-slate-500">{s.school}</p></td>
                  <td className="px-4 py-3 text-slate-600">{formatDate(s.created_at)}</td>
                  <td className="px-4 py-3">
                    {premium ? <span className="chip-accent"><Crown className="h-3 w-3" />until {formatDate(s.premium_until!)}</span> : <span className="text-slate-400">Free</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1.5">
                      {[30, 90].map((d) => (
                        <form key={d} action={setPremium}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="days" value={d} />
                          <button className="btn-outline px-2.5 py-1 text-xs">+{d} days</button></form>
                      ))}
                      {premium && <form action={setPremium}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="days" value={0} />
                        <button className="btn-ghost px-2.5 py-1 text-xs text-red-700 hover:bg-red-50">Remove</button></form>}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!students.length && <tr><td colSpan={5} className="p-10 text-center text-slate-500">{q ? 'No match.' : 'No students yet. They appear here when they sign up.'}</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
