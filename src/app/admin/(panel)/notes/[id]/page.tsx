import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import NoteForm from '@/components/admin/NoteForm';
import { requireAdmin } from '@/lib/admin';
import { deleteNote } from '@/lib/actions/admin';
import type { Note } from '@/lib/types';

export default async function EditNote({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let note: Note | undefined;
  if (id !== 'new') {
    const { db } = await requireAdmin();
    const { data } = await db.from('notes').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    note = data as Note;
  }
  return (
    <>
      <Link href="/admin/notes" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All notes</Link>
      <AdminTitle title={note ? 'Edit note' : 'Add a note'}>
        {note?.id && <DeleteButton action={deleteNote} id={note.id} what="this note" />}
      </AdminTitle>
      <NoteForm note={note} />
    </>
  );
}
