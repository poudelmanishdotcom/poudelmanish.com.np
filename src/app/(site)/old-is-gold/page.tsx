import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import OldIsGold from '@/components/OldIsGold';
import { getSolved } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Old is Gold: Solved Past Physics Questions',
  description: 'Past NEB, A Level and CTEVT physics exam questions solved step by step, with handwritten solutions and videos.',
  alternates: { canonical: '/old-is-gold' },
};

export default async function OldIsGoldPage() {
  const items = await getSolved();
  return (
    <>
      <PageHeader eyebrow="Old is Gold" title="Past questions, solved step by step">
        Try each question on paper first. Then open it and check every step, the way an examiner marks it.
      </PageHeader>
      <section className="container-x py-10"><OldIsGold items={items} /></section>
    </>
  );
}
