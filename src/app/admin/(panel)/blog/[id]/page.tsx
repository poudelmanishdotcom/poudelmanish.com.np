import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import AdminTitle from '@/components/admin/AdminTitle';
import DeleteButton from '@/components/admin/DeleteButton';
import PostForm from '@/components/admin/PostForm';
import { requireAdmin } from '@/lib/admin';
import { deletePost } from '@/lib/actions/admin';
import type { Post } from '@/lib/types';

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let post: Post | undefined;
  if (id !== 'new') {
    const { db } = await requireAdmin();
    const { data } = await db.from('posts').select('*').eq('id', Number(id)).maybeSingle();
    if (!data) notFound();
    post = data as Post;
  }
  return (
    <>
      <Link href="/admin/blog" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-700"><ArrowLeft className="h-4 w-4" />All posts</Link>
      <AdminTitle title={post ? 'Edit post' : 'Write a post'}>
        {post?.id && <DeleteButton action={deletePost} id={post.id} what="this post" />}
      </AdminTitle>
      <PostForm post={post} />
    </>
  );
}
