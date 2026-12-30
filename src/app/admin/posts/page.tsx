import Link from 'next/link';
import { ExternalLink, Pencil, Plus } from 'lucide-react';
import { DeleteActionButton } from '@/components/admin/delete-action-button';
import { PublishToggleButton } from '@/components/admin/publish-toggle-button';
import { Card } from '@/components/ui/card';
import { deletePost } from '@/lib/actions/posts';
import { requireAdmin } from '@/lib/auth/require-admin';
import { formatDate } from '@/lib/utils';

export default async function AdminPostsPage() {
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const { data: posts } = await supabase
    .from('posts')
    .select(
      'id, title, slug, is_published, published_at, updated_at, projects(title)'
    )
    .order('updated_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Quản lý Bài viết Tiến độ (Devlog)
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Bao gồm cả bài đã xuất bản và bản nháp. Bấm vào nhãn trạng thái để chuyển đổi nhanh Nháp / Công khai.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Viết bài mới
        </Link>
      </div>

      <Card className="overflow-hidden">
        {!posts || posts.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Chưa có bài viết nào. Hãy viết bài cập nhật tiến độ đầu tiên!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Tiêu đề bài viết</th>
                  <th className="px-4 py-3">Dự án gắn kèm</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Cập nhật</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {posts.map((post) => {
                  const proj = Array.isArray(post.projects)
                    ? post.projects[0] ?? null
                    : (post.projects as { title: string } | null);

                  return (
                    <tr key={post.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-foreground">
                          {post.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          /updates/{post.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {proj?.title || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <PublishToggleButton
                          postId={post.id}
                          isPublished={post.is_published}
                        />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatDate(post.updated_at)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          {post.is_published && (
                            <Link
                              href={`/updates/${post.slug}`}
                              target="_blank"
                              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              Xem
                            </Link>
                          )}
                          <Link
                            href={`/admin/posts/${post.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/10"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Soạn
                          </Link>
                          <DeleteActionButton
                            itemTitle={post.title}
                            onDelete={deletePost.bind(null, post.id)}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
