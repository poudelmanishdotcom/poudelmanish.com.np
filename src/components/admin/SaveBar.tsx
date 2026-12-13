'use client';

import { useFormStatus } from 'react-dom';
import { Eye, Loader2, Send, Save } from 'lucide-react';

/** Sticky bottom bar with "Save draft" and "Publish" buttons. */
export default function SaveBar({ status, viewHref, publishLabel = 'Publish', message }: { status?: string; viewHref?: string; publishLabel?: string; message?: { ok: boolean; message: string } | null }) {
  const { pending } = useFormStatus();
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
      {/* Pressing Enter in a field clicks the form's first button. Make that keep the current status,
          so Enter never unpublishes something by accident. */}
      <button type="submit" name="intent" value={status === 'published' ? 'publish' : 'draft'} tabIndex={-1} aria-hidden="true" className="sr-only">Save</button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          {message && !message.ok ? <span role="alert" className="font-medium text-red-700">{message.message}</span>
            : status ? <span className="text-slate-500">Currently: <StatusBadge status={status} /></span> : <span className="text-slate-500">New — not saved yet</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {viewHref && status === 'published' && (
            <a href={viewHref} target="_blank" rel="noopener noreferrer" className="btn-ghost"><Eye className="h-4 w-4" />View on site</a>
          )}
          <button type="submit" name="intent" value="draft" disabled={pending} className="btn-outline">
            <Save className="h-4 w-4" /> {status === 'published' ? 'Unpublish (save as draft)' : 'Save draft'}
          </button>
          <button type="submit" name="intent" value="publish" disabled={pending} className="btn-primary">
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} {status === 'published' ? 'Save & keep published' : publishLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  return status === 'published' ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Published</span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 ring-1 ring-amber-200"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Draft</span>
  );
}
