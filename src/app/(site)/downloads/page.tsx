import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, FileText } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { getNotes, getResources } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'PDF Downloads',
  description: 'Download Class 12 physics notes, question sets and study sheets as PDF.',
  alternates: { canonical: '/downloads' },
};

export default async function DownloadsPage() {
  const [resources, notes] = await Promise.all([getResources(), getNotes()]);
  const items = [
    ...resources.map((r) => ({ key: `r${r.id}`, title: r.title, text: r.description, unit: r.unit, url: r.file_url, date: r.created_at })),
    ...notes.filter((n) => n.pdf_url).map((n) => ({ key: n.slug, title: n.title, text: n.summary, unit: n.unit, url: n.pdf_url!, date: n.updated_at ?? '' })),
  ];
  return (
    <>
      <PageHeader eyebrow="Downloads · PDF" title="Notes & sheets to download">
        Save them on your phone or print them for offline study.
      </PageHeader>
      <section className="container-x py-10">
        {items.length === 0 ? (
          <div className="card mx-auto max-w-xl p-10 text-center">
            <FileText className="mx-auto h-10 w-10 text-accent-500" />
            <h2 className="mt-4 text-xl font-semibold">PDFs are on their way</h2>
            <p className="mt-2 text-slate-600">
              Meanwhile, every chapter note can be printed or saved as PDF from its page. Open a <Link href="/notes" className="font-semibold text-brand-700 underline">chapter</Link> and tap “Print / save as PDF”.
            </p>
          </div>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((it) => (
              <li key={it.key} className="card flex gap-4 p-5">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-50 text-accent-600"><FileText className="h-6 w-6" /></span>
                <div className="min-w-0 flex-1">
                  {it.unit && <span className="chip">{it.unit}</span>}
                  <h2 className="mt-2 font-sans text-base font-semibold text-brand-900">{it.title}</h2>
                  {it.text && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{it.text}</p>}
                  <a href={it.url} target="_blank" rel="noopener noreferrer" className="btn-outline mt-4 py-2"><Download className="h-4 w-4" />Download PDF</a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
