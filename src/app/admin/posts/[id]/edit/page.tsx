import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { PostForm } from '@/components/admin/post-form';
import { requireAdmin } from '@/lib/auth/require-admin';

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const [{ data: post }, { data: projects }] = await Promise.all([
    supabase.from('posts').select('*').eq('id', id).maybeSingle(),
    supabase
      .from('projects')
      .select('id, title')
      .order('sort_order', { ascending: true })
      .order('title', { ascending: true }),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại Danh sách Bài viết
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          Chỉnh sửa Bài viết: {post.title}
        </h1>
      </div>

      <PostForm post={post} projects={projects ?? []} />
    </div>
  );
}
