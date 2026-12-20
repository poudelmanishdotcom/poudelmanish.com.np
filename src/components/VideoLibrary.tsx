'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { Crown, Lock, Play, X } from 'lucide-react';
import { youtubeId } from '@/lib/format';
import { COURSES, courseOf, itemCourse } from '@/data/courses';
import type { Video } from '@/lib/types';

export default function VideoLibrary({ videos, chapters, initialChapter = '' }: { videos: Video[]; chapters: { slug: string; title: string }[]; initialChapter?: string }) {
  const [course, setCourse] = useState('');
  const courses = COURSES.filter((c) => videos.some((v) => itemCourse(v) === c.id));
  const [chapter, setChapter] = useState(initialChapter);
  const [playing, setPlaying] = useState<Video | null>(null);

  useEffect(() => {
    if (!playing) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPlaying(null);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [playing]);

  const shown = videos.filter((v) => (!course || itemCourse(v) === course) && (!chapter || v.note_slug === chapter));
  const groups = useMemo(() => {
    const map = new Map<string, Video[]>();
    for (const v of shown) {
      const key = v.note_slug ?? '';
      map.set(key, [...(map.get(key) ?? []), v]);
    }
    return [...map.entries()];
  }, [shown]);
  const title = (slug: string) => chapters.find((c) => c.slug === slug)?.title.split(':')[0] ?? 'General lessons';
  const playId = youtubeId(playing?.youtube_url);

  return (
    <div>
      <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border border-slate-200 p-1">
          {[{ id: '', short: 'All' }, ...courses].map((c) => (
            <button key={c.id} type="button" aria-pressed={course === c.id} onClick={() => setCourse(c.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold ${course === c.id ? 'bg-accent-500 text-white' : 'text-slate-600'}`}>{c.short}</button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="font-medium text-slate-700">Chapter</span>
          <select value={chapter} onChange={(e) => setChapter(e.target.value)} className="input py-2">
            <option value="">All chapters</option>
            {chapters.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
          </select>
        </label>
      </div>

      {groups.map(([slug, list]) => (
        <section key={slug} className="mt-10">
          <h2 className="text-2xl font-semibold">{title(slug)}</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((v) => {
              const id = youtubeId(v.youtube_url);
              return (
                <article key={v.id} className="card group overflow-hidden">
                  <button type="button" disabled={v.locked} onClick={() => setPlaying(v)} aria-label={v.locked ? `${v.title} (premium, locked)` : `Play ${v.title}`}
                    className="relative block aspect-video w-full overflow-hidden bg-gradient-to-br from-brand-700 to-brand-900 text-left disabled:cursor-default">
                    {id && !v.locked ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition group-hover:scale-105" />
                    ) : (
                      <span aria-hidden className="absolute inset-0 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px]" />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center">
                      {v.locked ? (
                        <span className="flex flex-col items-center gap-2 text-white"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15 backdrop-blur"><Lock className="h-6 w-6" /></span><span className="text-xs font-semibold tracking-wider uppercase">Premium</span></span>
                      ) : (
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-accent-500 text-white shadow-lg transition group-hover:scale-110"><Play className="ml-0.5 h-6 w-6 fill-current" /></span>
                      )}
                    </span>
                    {v.duration_label && <span className="absolute right-2 bottom-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-medium text-white">{v.duration_label}</span>}
                  </button>
                  <div className="p-5">
                    <div className="flex items-center gap-2">
                      <span className="chip">{courseOf(itemCourse(v))?.short}</span>
                      {v.is_free ? <span className="chip-accent">Free</span> : <span className="inline-flex items-center gap-1 rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-medium text-white"><Crown className="h-3 w-3" />Premium</span>}
                    </div>
                    <h3 className="mt-3 font-sans text-base font-semibold text-brand-900">{v.title}</h3>
                    {v.description && <p className="mt-1 line-clamp-2 text-sm text-slate-600">{v.description}</p>}
                    {v.locked && <Link href="/classes" className="mt-3 inline-block text-sm font-semibold text-accent-600 hover:underline">Unlock with premium →</Link>}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}

      {!shown.length && (
        <div className="card mt-8 p-12 text-center">
          <Play className="mx-auto h-10 w-10 text-accent-500" />
          <h2 className="mt-4 text-xl font-semibold">Video lessons are coming soon</h2>
          <p className="mt-2 text-slate-600">Meanwhile, read the notes and try the practice questions.</p>
        </div>
      )}

      {playing && playId && (
        <div role="dialog" aria-modal="true" aria-label={playing.title} className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4" onClick={() => setPlaying(null)}>
          <div className="w-full max-w-4xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between gap-4 text-white">
              <h2 className="font-sans text-lg font-semibold text-white">{playing.title}</h2>
              <button type="button" onClick={() => setPlaying(null)} aria-label="Close video" className="rounded-full p-2 hover:bg-white/10"><X className="h-6 w-6" /></button>
            </div>
            <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
              <iframe src={`https://www.youtube-nocookie.com/embed/${playId}?autoplay=1&rel=0&modestbranding=1`} title={playing.title} className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
