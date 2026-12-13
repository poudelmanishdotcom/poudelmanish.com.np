import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import VideoForm from '@/components/admin/VideoForm';
import { requireAdmin } from '@/lib/admin';
import { deleteVideo } from '@/lib/actions/admin';
import type { Video } from '@/lib/types';

export default async function EditVideo({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireAdmin();
  let video: Video | undefined;
  if (id !== 'new') {
    const { data } = await db.from('videos').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    video = data as Video;
  }
  const { data: notes } = await db.from('notes').select('slug,title,grade').order('grade').order('sort_order');
  return (
    <>
      <Link href="/admin/videos" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All videos</Link>
      <AdminTitle title={video ? 'Edit video' : 'Add a video'}>
        {video?.id && <DeleteButton action={deleteVideo} id={video.id} what="this video" />}
      </AdminTitle>
      <VideoForm video={video} notes={notes ?? []} />
    </>
  );
}
