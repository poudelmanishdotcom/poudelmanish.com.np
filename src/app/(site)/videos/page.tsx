import type { Metadata } from 'next';
import Link from 'next/link';
import { Crown } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import VideoLibrary from '@/components/VideoLibrary';
import { getNotes, getVideosPublic } from '@/lib/content';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { serverClient } from '@/lib/supabase/server';
import { currentUser } from '@/lib/user';
import type { Video } from '@/lib/types';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: 'Video Lessons',
  description: 'Class 11 and 12 physics video lessons: derivations, numericals and concepts explained step by step.',
  alternates: { canonical: '/videos' },
};

export default async function VideosPage({ searchParams }: { searchParams: Promise<{ chapter?: string }> }) {
  const [{ chapter }, notes, user] = await Promise.all([searchParams, getNotes(), currentUser()]);
  let videos: Video[];
  if (user && isSupabaseConfigured()) {
    const db = await serverClient(); // as the student, so their premium unlocks links
    videos = ((await db.rpc('list_videos')).data as Video[]) ?? [];
  } else {
    videos = await getVideosPublic();
  }
  const anyLocked = videos.some((v) => v.locked);
  return (
    <>
      <PageHeader eyebrow="Video lessons · Class 11 & 12" title="Watch, pause, rewind — learn at your pace">
        Concepts, derivations and solved numericals on video. Free lessons for everyone; premium lessons for enrolled students.
      </PageHeader>
      <section className="container-x py-10">
        {anyLocked && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-accent-200 bg-accent-50 px-5 py-4">
            <p className="text-sm text-accent-700"><Crown className="mr-1.5 inline h-4 w-4" />Some lessons are for premium students. {user ? '' : 'Already enrolled? Log in to watch.'}</p>
            <div className="flex gap-2">
              {!user && <Link href="/login?next=/videos" className="btn-outline py-2">Log in</Link>}
              <Link href="/classes" className="btn-accent py-2">Get premium</Link>
            </div>
          </div>
        )}
        <VideoLibrary videos={videos} chapters={notes.map((n) => ({ slug: n.slug, title: n.title }))} initialChapter={chapter ?? ''} />
      </section>
    </>
  );
}
