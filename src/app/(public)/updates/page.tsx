import type { Metadata } from 'next';
import { PaginatedPostList } from '@/components/public/paginated-post-list';
import type { PostCardItem } from '@/components/public/post-card';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Nhật ký Tiến độ (Devlog)',
  description:
    'Các bài viết kỹ thuật, ghi chép thiết kế hệ thống và tiến độ phát triển dự án thực tế.',
};

export default async function UpdatesPage() {
  let posts: PostCardItem[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();
    const { data } = await supabase
      .from('posts')
      .select(
        'id, slug, title, excerpt, cover_image, published_at, created_at, projects(title, slug)'
      )
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .order('created_at', { ascending: false });

    posts = (data ?? []).map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      excerpt: row.excerpt,
      cover_image: row.cover_image,
      published_at: row.published_at,
      created_at: row.created_at,
      project: Array.isArray(row.projects)
        ? row.projects[0] ?? null
        : (row.projects as { title: string; slug: string } | null),
    }));
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-6 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Nhật ký Tiến độ (Devlog)
        </h1>
        <p className="text-muted-foreground">
          Dòng thời gian toàn bộ các bài viết cập nhật tiến độ, xử lý sự cố và chia sẻ kiến thức kỹ thuật.
        </p>
      </div>

      <PaginatedPostList posts={posts} />
    </div>
  );
}
