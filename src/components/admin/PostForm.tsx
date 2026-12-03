'use client';

import { useActionState, useState } from 'react';
import { savePost, type FormState } from '@/lib/actions/admin';
import { slugify } from '@/lib/format';
import type { Post } from '@/lib/types';
import FileUpload from './FileUpload';
import MarkdownEditor from './MarkdownEditor';
import SaveBar from './SaveBar';

export default function PostForm({ post }: { post?: Post }) {
  const [state, action] = useActionState<FormState, FormData>(savePost, null);
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [touched, setTouched] = useState(Boolean(post));
  return (
    <form action={action} className="space-y-8">
      {post?.id && <input type="hidden" name="id" value={post.id} />}
      {post?.published_at && <input type="hidden" name="published_at" value={post.published_at} />}
      <section className="card space-y-5 p-5 sm:p-6">
        <div>
          <label htmlFor="title" className="label">Title *</label>
          <input id="title" name="title" required className="input text-base" defaultValue={post?.title ?? ''}
            onChange={(e) => { if (!touched) setSlug(slugify(e.target.value)); }} />
        </div>
        <div>
          <label htmlFor="slug" className="label">Web address</label>
          <div className="flex items-center rounded-xl border border-slate-300 bg-slate-50 text-sm">
            <span className="pl-3.5 text-slate-500">/blog/</span>
            <input id="slug" name="slug" className="w-full bg-transparent px-1 py-2.5 focus:outline-none" value={slug} onChange={(e) => { setSlug(e.target.value); setTouched(true); }} />
          </div>
        </div>
        <div>
          <label htmlFor="excerpt" className="label">Short description</label>
          <textarea id="excerpt" name="excerpt" rows={2} maxLength={600} className="input" defaultValue={post?.excerpt ?? ''} placeholder="Shown on the blog list and in Google results." />
        </div>
        <FileUpload name="cover_url" label="Cover image (optional)" accept="image/*" folder="covers" image defaultValue={post?.cover_url} />
      </section>
      <section className="card p-5 sm:p-6">
        <MarkdownEditor name="body" label="Post content" rows={22} defaultValue={post?.body ?? ''} />
      </section>
      <SaveBar status={post?.status} viewHref={post ? `/blog/${post.slug}` : undefined} message={state} />
    </form>
  );
}
