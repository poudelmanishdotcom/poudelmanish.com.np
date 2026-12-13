'use client';

import { useRef, useState } from 'react';
import { FileText, Loader2, Trash2, Upload } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';

/** Uploads a file to Supabase Storage and stores its public URL in a hidden form field. */
export async function uploadFile(file: File, folder: string): Promise<string> {
  const db = browserClient();
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/-+/g, '-');
  const path = `${folder}/${Date.now()}-${safe}`;
  const { error } = await db.storage.from('files').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type });
  if (error) throw error;
  return db.storage.from('files').getPublicUrl(path).data.publicUrl;
}

export default function FileUpload({
  name, label, defaultValue = '', accept = 'application/pdf', folder = 'pdfs', hint, image = false,
}: { name: string; label: string; defaultValue?: string | null; accept?: string; folder?: string; hint?: string; image?: boolean }) {
  const [url, setUrl] = useState(defaultValue ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  const onPick = async (file?: File) => {
    if (!file) return;
    if (file.size > 25 * 1024 * 1024) return setError('File is larger than 25 MB. Please compress it first.');
    setBusy(true); setError('');
    try {
      setUrl(await uploadFile(file, folder));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div>
      <span className="label">{label}</span>
      <input type="hidden" name={name} value={url} />
      {url ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-14 w-20 rounded-lg object-cover" />
          ) : (
            <FileText className="h-8 w-8 shrink-0 text-accent-600" />
          )}
          <a href={url} target="_blank" rel="noopener noreferrer" className="min-w-0 flex-1 truncate text-sm font-medium text-brand-700 underline">
            {decodeURIComponent(url.split('/').pop() ?? 'file')}
          </a>
          <button type="button" onClick={() => setUrl('')} className="btn-ghost px-3 py-1.5 text-red-700 hover:bg-red-50">
            <Trash2 className="h-4 w-4" /> Remove
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); onPick(e.dataTransfer.files?.[0]); }}
          disabled={busy}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-sm text-slate-600 transition hover:border-brand-300 hover:bg-brand-50"
        >
          {busy ? <Loader2 className="h-6 w-6 animate-spin text-brand-600" /> : <Upload className="h-6 w-6 text-brand-600" />}
          <span className="font-medium">{busy ? 'Uploading…' : 'Click to choose a file, or drop it here'}</span>
        </button>
      )}
      <input ref={input} type="file" accept={accept} className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />
      {hint && <p className="hint">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
