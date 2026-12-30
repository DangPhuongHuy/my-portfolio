import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock, FolderKanban } from 'lucide-react';
import { MarkdownRenderer } from '@/components/public/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import { estimateReadingMinutes, formatDate } from '@/lib/utils';

export const revalidate = 3600;

export async function generateStaticParams() {
  if (!isSupabaseConfigured()) return [];
  const supabase = createPublicSupabaseClient();
  const { data } = await supabase
    .from('posts')
    .select('slug')
    .eq('is_published', true);
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSupabaseConfigured()) return { title: 'Bài viết Devlog' };

  const supabase = createPublicSupabaseClient();
  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt, cover_image, published_at')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (!post) return { title: 'Không tìm thấy bài viết' };

  return {
    title: post.title,
    description: post.excerpt || undefined,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt || undefined,
      publishedTime: post.published_at || undefined,
      images: post.cover_image ? [post.cover_image] : undefined,
    },
  };
}

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSupabaseConfigured()) notFound();

  const supabase = createPublicSupabaseClient();
  const { data: post } = await supabase
    .from('posts')
    .select('*, projects(title, slug)')
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  // Tra ve 404 Not Found neu sai slug hoac bai viet dang la Ban nhap (is_published = false)
  if (!post) {
    notFound();
  }

  const linkedProject = Array.isArray(post.projects)
    ? post.projects[0] ?? null
    : (post.projects as { title: string; slug: string } | null);

  const readingMinutes = estimateReadingMinutes(post.content);

  return (
    <article className="mx-auto max-w-3xl space-y-8 px-6 py-12">
      <div className="space-y-4">
        <Link
          href="/updates"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay lại Nhật ký Tiến độ
        </Link>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(post.published_at || post.created_at)}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {readingMinutes} phút đọc
          </span>
          {linkedProject && (
            <Link href={`/projects/${linkedProject.slug}`}>
              <Badge variant="default" className="gap-1 hover:opacity-80">
                <FolderKanban className="h-3 w-3" />
                Dự án: {linkedProject.title}
              </Badge>
            </Link>
          )}
        </div>

        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
          {post.title}
        </h1>

        {post.excerpt && (
          <p className="text-base leading-relaxed text-muted-foreground">
            {post.excerpt}
          </p>
        )}
      </div>

      {post.cover_image && (
        <div className="overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
          <img
            src={post.cover_image}
            alt={post.title}
            className="max-h-[440px] w-full object-cover"
          />
        </div>
      )}

      <div className="border-t border-border pt-8">
        <MarkdownRenderer content={post.content} />
      </div>
    </article>
  );
}
