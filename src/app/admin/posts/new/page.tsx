import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { PostForm } from '@/components/admin/post-form';
import { requireAdmin } from '@/lib/auth/require-admin';

export default async function NewPostPage() {
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const { data: projects } = await supabase
    .from('projects')
    .select('id, title')
    .order('sort_order', { ascending: true })
    .order('title', { ascending: true });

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
          Viết bài Cập nhật Tiến độ mới
        </h1>
      </div>

      <PostForm projects={projects ?? []} />
    </div>
  );
}
