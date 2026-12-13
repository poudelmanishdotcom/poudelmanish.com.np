'use client';

import { useActionState, useState } from 'react';
import { saveVideo, type FormState } from '@/lib/actions/admin';
import { youtubeId } from '@/lib/format';
import type { Video } from '@/lib/types';
import AccessRadio from './AccessRadio';
import SaveBar from './SaveBar';

export default function VideoForm({ video, notes }: { video?: Video; notes: { slug: string; title: string; grade: number }[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveVideo, null);
  const [url, setUrl] = useState(video?.youtube_url ?? '');
  const yt = youtubeId(url);
  return (
    <form action={action} className="space-y-6">
      {video?.id && <input type="hidden" name="id" value={video.id} />}
      <section className="card grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-5">
          <div>
            <label htmlFor="v-url" className="label">YouTube link *</label>
            <input id="v-url" name="youtube_url" required className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtu.be/…" />
            <p className="mt-1 text-xs text-slate-500">Upload to YouTube first. For premium videos, set the YouTube video to <strong>Unlisted</strong> so only students who unlock it here can find it.</p>
          </div>
          <div>
            <label htmlFor="v-title" className="label">Title *</label>
            <input id="v-title" name="title" required className="input" defaultValue={video?.title} placeholder="e.g. Photoelectric effect — Einstein's equation explained" />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label htmlFor="v-grade" className="label">Class</label>
              <select id="v-grade" name="grade" className="input" defaultValue={video?.grade ?? 12}><option value={11}>Class 11</option><option value={12}>Class 12</option></select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="v-note" className="label">Chapter (optional)</label>
              <select id="v-note" name="note_slug" className="input" defaultValue={video?.note_slug ?? ''}>
                <option value="">— Not linked to a note —</option>
                {notes.map((n) => <option key={n.slug} value={n.slug}>Class {n.grade} · {n.title}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="v-desc" className="label">Short description</label>
            <textarea id="v-desc" name="description" rows={3} className="input" defaultValue={video?.description} />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="v-dur" className="label">Length</label>
              <input id="v-dur" name="duration_label" className="input" defaultValue={video?.duration_label} placeholder="e.g. 18 min" />
            </div>
            <div>
              <label htmlFor="v-sort" className="label">Order (smaller shows first)</label>
              <input id="v-sort" name="sort_order" type="number" className="input" defaultValue={video?.sort_order ?? 0} />
            </div>
          </div>
          <AccessRadio free={video?.is_free ?? true} />
        </div>
        <div>
          <p className="label">Preview</p>
          <div className="aspect-video overflow-hidden rounded-xl bg-slate-100">
            {yt ? <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" /> : <p className="grid h-full place-items-center p-4 text-center text-sm text-slate-500">Paste a YouTube link to see the thumbnail.</p>}
          </div>
        </div>
      </section>
      <SaveBar status={video?.status} viewHref="/videos" message={state} />
    </form>
  );
}
