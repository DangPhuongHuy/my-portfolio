import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ExternalLink, GitBranch, Star } from 'lucide-react';
import { MarkdownRenderer } from '@/components/public/markdown-renderer';
import { PostCard, type PostCardItem } from '@/components/public/post-card';
import { Badge } from '@/components/ui/badge';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import type { ProjectStatus } from '@/types/database';

export const revalidate = 3600;

const STATUS_LABELS: Record<
  ProjectStatus,
  { label: string; variant: 'warning' | 'success' | 'secondary' }
> = {
  in_progress: { label: 'Đang phát triển', variant: 'warning' },
  completed: { label: 'Hoàn thành', variant: 'success' },
  archived: { label: 'Lưu trữ', variant: 'secondary' },
};

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) return [];
  const supabase = createPublicSupabaseClient();
  const { data } = await supabase.from('projects').select('slug');
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSupabaseConfigured()) return { title: 'Chi tiết Dự án' };

  const supabase = createPublicSupabaseClient();
  const { data: project } = await supabase
    .from('projects')
    .select('title, summary, cover_image')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) return { title: 'Không tìm thấy dự án' };

  return {
    title: project.title,
    description: project.summary || `Chi tiết dự án ${project.title} và nhật ký tiến độ.`,
    openGraph: {
      title: project.title,
      description: project.summary || undefined,
      images: project.cover_image ? [project.cover_image] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) notFound();

  const supabase = createPublicSupabaseClient();
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!project) {
    notFound();
  }

  const { data: relatedPostsRaw } = await supabase
    .from('posts')
    .select('id, slug, title, excerpt, cover_image, published_at, created_at')
    .eq('project_id', project.id)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .order('created_at', { ascending: false });

  const devlogs: PostCardItem[] = (relatedPostsRaw ?? []).map((p) => ({
    ...p,
    project: null,
  }));

  const statusInfo = STATUS_LABELS[project.status] ?? STATUS_LABELS.in_progress;

  return (
    <article className="mx-auto max-w-4xl space-y-12 px-6 py-12">
      <div className="space-y-5">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Danh mục Dự án
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={statusInfo.variant}>{statusInfo.label}</Badge>
          {project.featured && (
            <Badge variant="default" className="gap-1">
              <Star className="h-3 w-3 fill-current" />
              Dự án nổi bật
            </Badge>
          )}
        </div>

        <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {project.title}
        </h1>

        {project.summary && (
          <p className="text-lg leading-relaxed text-muted-foreground">
            {project.summary}
          </p>
        )}

        {project.tech_stack.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {project.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        {(project.demo_url || project.repo_url) && (
          <div className="flex flex-wrap items-center gap-3 pt-2">
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
              >
                <span>Trải nghiệm Live Demo</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <GitBranch className="h-4 w-4" />
                <span>Xem Mã nguồn (GitHub)</span>
              </a>
            )}
          </div>
        )}
      </div>

      {project.cover_image && (
        <div className="overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
          <img
            src={project.cover_image}
            alt={project.title}
            className="max-h-[480px] w-full object-cover"
          />
        </div>
      )}

      {project.description && (
        <section className="border-t border-border pt-8">
          <MarkdownRenderer content={project.description} />
        </section>
      )}

      <section className="space-y-5 border-t border-border pt-10">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Nhật ký phát triển dự án ({devlogs.length})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Chuỗi bài viết ghi lại tiến độ và các quyết định kỹ thuật của dự án này.
          </p>
        </div>

        {devlogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
            Dự án này chưa có bài cập nhật tiến độ công khai nào.
          </p>
        ) : (
          <div className="space-y-4">
            {devlogs.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </article>
  );
}
