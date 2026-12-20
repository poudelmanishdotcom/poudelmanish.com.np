import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import LabView from '@/components/lab/LabView';
import { LABS, labById } from '@/components/lab/registry';

export function generateStaticParams() { return LABS.map((l) => ({ id: l.id })); }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const l = labById((await params).id);
  if (!l) return {};
  return { title: `${l.title} simulation · V-Lab`, description: l.desc, alternates: { canonical: `/lab/${l.id}` } };
}

export default async function LabItem({ params }: { params: Promise<{ id: string }> }) {
  const l = labById((await params).id);
  if (!l) notFound();
  const others = LABS.filter((o) => o.id !== l.id).slice(0, 6);
  return (
    <>
      <PageHeader eyebrow={`V-Lab · ${l.chapter}`} title={l.title}>{l.desc}</PageHeader>
      <section className="container-x py-10">
        <div className="mb-6 flex flex-wrap gap-3">
          <Link href="/lab" className="btn-ghost"><ArrowLeft className="size-4" />All experiments</Link>
          {l.topic ? <Link href={`/notes/${l.topic}#mcq`} className="btn-outline"><BookOpen className="size-4" />Read the note and test it with MCQs</Link> : null}
        </div>
        <div className="card p-4 sm:p-8"><LabView id={l.id} /></div>
        <h2 className="mt-12 text-2xl font-semibold">More experiments</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {others.map((o) => <Link key={o.id} href={`/lab/${o.id}`} className="chip hover:border-brand-300">{o.title}</Link>)}
        </div>
      </section>
    </>
  );
}
