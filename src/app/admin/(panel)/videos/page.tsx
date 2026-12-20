import { courseLabel, itemCourse } from '@/data/courses';
import Link from 'next/link';
import { Lock, Pencil, Plus } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import Flash from '@/components/admin/Flash';
import { StatusBadge } from '@/components/admin/SaveBar';
import { requireAdmin } from '@/lib/admin';
import { youtubeId } from '@/lib/format';

export default async function AdminVideos({ searchParams }: { searchParams: Promise<{ saved?: string; deleted?: string }> }) {
  const { db } = await requireAdmin();
  const sp = await searchParams;
  const { data } = await db.from('videos').select('*').order('grade').order('sort_order').order('id');
  return (
    <>
      <AdminTitle title="Videos" text="YouTube lessons shown on the Videos page and inside each note.">
        <Link href="/admin/videos/new" className="btn-primary"><Plus className="h-4 w-4" />Add a video</Link>
      </AdminTitle>
      <Flash {...sp} />
      <div className="card overflow-hidden">
        <ul className="divide-y divide-slate-100">
          {(data ?? []).map((v) => {
            const yt = youtubeId(v.youtube_url ?? '');
            return (
              <li key={v.id}>
                <Link href={`/admin/videos/${v.id}`} className="flex flex-wrap items-center gap-4 px-5 py-3 hover:bg-slate-50">
                  <div className="aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    {yt && <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" className="h-full w-full object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 font-medium text-brand-900">{v.title}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                      {courseLabel(itemCourse(v))}{v.duration_label && ` · ${v.duration_label}`}
                      {!v.is_free && <span className="chip-accent"><Lock className="h-3 w-3" />Premium</span>}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                  <span className="btn-ghost px-3 py-1.5"><Pencil className="h-4 w-4" />Edit</span>
                </Link>
              </li>
            );
          })}
          {!data?.length && <li className="p-10 text-center text-slate-500">No videos yet. Upload a lesson to YouTube, then click <strong>Add a video</strong>.</li>}
        </ul>
      </div>
    </>
  );
}
