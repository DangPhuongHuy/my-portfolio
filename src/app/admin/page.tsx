import Link from 'next/link';
import {
  FileCheck2,
  FilePenLine,
  FolderKanban,
  Plus,
  Star,
  UserCircle,
} from 'lucide-react';
import { MfaSettingsCard } from '@/components/admin/mfa-settings-card';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { requireAdmin } from '@/lib/auth/require-admin';
import { formatDate } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const [{ data: projects }, { data: posts }, { data: profile }] =
    await Promise.all([
      supabase.from('projects').select('id, featured'),
      supabase
        .from('posts')
        .select('id, title, slug, is_published, updated_at')
        .order('updated_at', { ascending: false })
        .limit(6),
      supabase.from('profile').select('full_name, updated_at').eq('id', 1).maybeSingle(),
    ]);

  const totalProjects = projects?.length ?? 0;
  const featuredCount = (projects ?? []).filter((p) => p.featured).length;

  const { count: publishedCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('is_published', true);

  const { count: draftCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('is_published', false);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Bảng điều khiển Quản trị
          </h1>
          <p className="text-sm text-muted-foreground">
            Xin chào <strong className="text-foreground">{profile?.full_name || 'Admin'}</strong>! Quản lý hồ sơ, dự án và nhật ký tiến độ tại đây.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm Dự án
          </Link>
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Viết bài Devlog mới
          </Link>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Tổng số Dự án</span>
            <FolderKanban className="h-4 w-4 text-primary" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{totalProjects}</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Dự án Nổi bật</span>
            <Star className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">{featuredCount}</p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Bài viết Công khai</span>
            <FileCheck2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {publishedCount ?? 0}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-medium">Bản nháp đang viết</span>
            <FilePenLine className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">
            {draftCount ?? 0}
          </p>
        </Card>
      </div>

      {/* MFA SECURITY WIDGET */}
      <MfaSettingsCard />

      {/* RECENT POSTS & PROFILE SHORTCUT */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-foreground">
              Bài viết cập nhật gần đây
            </h2>
            <Link
              href="/admin/posts"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Quản lý tất cả →
            </Link>
          </div>

          {!posts || posts.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              Chưa có bài viết nào. Bấm &ldquo;Viết bài Devlog mới&rdquo; để khởi tạo!
            </p>
          ) : (
            <div className="mt-4 divide-y divide-border">
              {posts.map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/admin/posts/${post.id}/edit`}
                      className="block truncate font-medium text-foreground hover:text-primary"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      Cập nhật: {formatDate(post.updated_at)}
                    </p>
                  </div>
                  <Badge variant={post.is_published ? 'success' : 'warning'}>
                    {post.is_published ? 'Công khai' : 'Bản nháp'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex flex-col justify-between p-6">
          <div className="space-y-2">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UserCircle className="h-5 w-5" />
            </span>
            <h2 className="text-base font-bold text-foreground">
              Hồ sơ Cá nhân & Học vấn
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Cập nhật ảnh đại diện (tự động nén WebP & dọn ảnh cũ), mốc học vấn Timeline và danh sách liên kết mạng xã hội.
            </p>
            {profile?.updated_at && (
              <p className="pt-1 text-xs text-muted-foreground">
                Lần sửa cuối: {formatDate(profile.updated_at)}
              </p>
            )}
          </div>

          <Link
            href="/admin/profile"
            className="mt-6 inline-flex items-center justify-center rounded-lg border border-border bg-background px-4 py-2 text-xs font-semibold text-foreground hover:bg-muted"
          >
            Chỉnh sửa Hồ sơ →
          </Link>
        </Card>
      </div>
    </div>
  );
}
