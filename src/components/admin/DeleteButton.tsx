'use client';

import { Trash2 } from 'lucide-react';

/** Delete button with a confirmation prompt. */
export default function DeleteButton({ action, id, what = 'this item', small = false }: { action: (f: FormData) => Promise<void>; id: number; what?: string; small?: boolean }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm(`Delete ${what}? This cannot be undone.`)) e.preventDefault(); }}>
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={small ? 'btn-ghost px-2.5 py-1.5 text-red-700 hover:bg-red-50' : 'btn-danger'} aria-label={`Delete ${what}`}>
        <Trash2 className="h-4 w-4" />{!small && 'Delete'}
      </button>
    </form>
  );
}
