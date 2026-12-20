import type { Metadata } from 'next';
import PageHeader from '@/components/PageHeader';
import NotesBrowser from '@/components/NotesBrowser';
import { getNotes } from '@/lib/content';

export const revalidate = 300;
export const metadata: Metadata = {
  title: 'Physics Notes: NEB, A Level and CTEVT',
  description: 'NEB Grade 11 and 12, A Level and CTEVT physics chapter notes with key points, formulas and step-by-step derivations.',
  alternates: { canonical: '/notes' },
};

export default async function NotesPage() {
  const notes = await getNotes();
  return (
    <>
      <PageHeader eyebrow="Chapter notes · All courses" title="Physics notes, explained step by step">
        Key points, important formulas, full derivations and exam-style questions for each chapter.
      </PageHeader>
      <section className="container-x py-12">
        <NotesBrowser notes={notes} />
      </section>
    </>
  );
}
