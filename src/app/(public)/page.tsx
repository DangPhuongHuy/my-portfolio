import Link from 'next/link';
import { ArrowRight, ExternalLink, Sparkles } from 'lucide-react';
import { EducationTimeline } from '@/components/public/education-timeline';
import { MarkdownRenderer } from '@/components/public/markdown-renderer';
import { PostCard, type PostCardItem } from '@/components/public/post-card';
import { ProjectCard } from '@/components/public/project-card';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import { parseEducationList, parseSocialLinks } from '@/lib/utils';
import type { ProfileRow, ProjectRow } from '@/types/database';

export const revalidate = 3600;

export default async function HomePage() {
  let profile: ProfileRow | null = null;
  let featuredProjects: ProjectRow[] = [];
  let recentPosts: PostCardItem[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();

    const [profileRes, featuredRes, postsRes] = await Promise.all([
      supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('projects')
        .select('*')
        .order('featured', { ascending: false })
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('posts')
        .select(
          'id, slug, title, excerpt, cover_image, published_at, created_at, projects(title, slug)'
        )
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(3),
    ]);

    profile = profileRes.data;
    const allTopProjects = featuredRes.data ?? [];
    const explicitlyFeatured = allTopProjects.filter((p) => p.featured);
    featuredProjects =
      explicitlyFeatured.length > 0 ? explicitlyFeatured : allTopProjects;

    recentPosts = (postsRes.data ?? []).map((row) => ({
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

  const fullName = profile?.full_name || 'Chào mừng đến với Portfolio';
  const headline =
    profile?.headline || 'Full-Stack Developer • Next.js & Supabase';
  const bio =
    profile?.bio ||
    'Hệ thống đã khởi tạo thành công. Hãy cấu hình `.env.local`, chạy SQL migrations và truy cập `/admin` để cập nhật hồ sơ cá nhân, dự án cùng các bài viết Devlog đầu tiên.';
  const education = parseEducationList(profile?.education);
  const socialLinks = parseSocialLinks(profile?.social_links);

  return (
    <div className="mx-auto max-w-5xl space-y-20 px-6 py-14">
      {/* HERO SECTION */}
      <section className="flex flex-col-reverse items-start justify-between gap-8 md:flex-row md:items-center">
        <div className="flex-1 space-y-5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Portfolio & Nhật ký Tiến độ (Devlog)</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
            {fullName}
          </h1>

          <p className="text-lg font-medium text-primary">{headline}</p>

          <div className="text-muted-foreground">
            <MarkdownRenderer content={bio} />
          </div>

          {socialLinks.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              {socialLinks.map((link, idx) => (
                <a
                  key={`${link.platform}-${idx}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground shadow-sm transition-colors hover:border-primary/50 hover:bg-muted"
                >
                  <span>{link.label || link.platform}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </a>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-opacity hover:opacity-90"
            >
              <span>Khám phá Dự án</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/updates"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <span>Đọc Nhật ký Tiến độ</span>
            </Link>
          </div>
        </div>

        <div className="shrink-0">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={fullName}
              className="h-36 w-36 rounded-2xl border-2 border-border object-cover shadow-lg sm:h-44 sm:w-44"
            />
          ) : (
            <div className="flex h-36 w-36 items-center justify-center rounded-2xl border-2 border-border bg-gradient-to-br from-primary/20 via-muted to-secondary text-4xl font-bold text-primary shadow-md sm:h-44 sm:w-44">
              {fullName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </section>

      {/* FEATURED PROJECTS */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Dự án tiêu biểu
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Các sản phẩm tự thiết kế kiến trúc, phát triển và vận hành thực tế.
            </p>
          </div>
          <Link
            href="/projects"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Xem tất cả →
          </Link>
        </div>

        {featuredProjects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            Chưa có dự án nào được đăng tải.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2">
            {featuredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* LATEST DEVLOGS */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Nhật ký tiến độ mới nhất
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ghi chép kỹ thuật, giải pháp xử lý lỗi và cập nhật tiến độ hàng tuần.
            </p>
          </div>
          <Link
            href="/updates"
            className="text-sm font-semibold text-primary hover:underline"
          >
            Xem toàn bộ Devlog →
          </Link>
        </div>

        {recentPosts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
            Chưa có bài cập nhật tiến độ nào được công khai.
          </div>
        ) : (
          <div className="space-y-4">
            {recentPosts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>

      {/* EDUCATION TIMELINE */}
      {education.length > 0 && (
        <section className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Học vấn & Đào tạo
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Nền tảng chuyên môn và các cột mốc học tập quan trọng.
            </p>
          </div>
          <EducationTimeline items={education} />
        </section>
      )}
    </div>
  );
}
