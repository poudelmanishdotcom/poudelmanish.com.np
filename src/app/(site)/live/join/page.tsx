import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { serverClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Join the live class', robots: { index: false } };

export default async function JoinLive() {
  let link = '';
  if (isSupabaseConfigured()) {
    const db = await serverClient();
    const { data: { user } } = await db.auth.getUser();
    if (!user) redirect('/login?next=/live/join');
    const { data } = await db.from('private_settings').select('live_class_link').eq('id', 1).maybeSingle();
    link = data?.live_class_link ?? '';
  }
  if (/^https:\/\//.test(link)) redirect(link);
  return (
    <>
      <PageHeader eyebrow="Live classes" title="The class link is not ready yet">
        Your teacher has not added the meeting link. Please check again a few minutes before class, or ask on WhatsApp.
      </PageHeader>
      <section className="container-x py-10"><Link href="/live" className="btn-outline">See the timetable</Link></section>
    </>
  );
}
