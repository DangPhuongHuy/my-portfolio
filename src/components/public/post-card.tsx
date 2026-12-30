import Link from 'next/link';
import { Calendar, FolderKanban } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

export interface PostCardItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  cover_image: string | null;
  published_at: string | null;
  created_at: string;
  project?: { title: string; slug: string } | null;
}

export function PostCard({ post }: { post: PostCardItem }) {
  return (
    <Card className="group overflow-hidden transition-all duration-200 hover:border-primary/40 hover:shadow-md">
      <div className="flex flex-col sm:flex-row">
        {post.cover_image && (
          <Link
            href={`/updates/${post.slug}`}
            className="block aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted sm:aspect-auto sm:w-52"
          >
            <img
              src={post.cover_image}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>
        )}

        <div className="flex flex-1 flex-col justify-between p-5">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(post.published_at || post.created_at)}
              </span>

              {post.project && (
                <Link href={`/projects/${post.project.slug}`}>
                  <Badge variant="default" className="gap-1 hover:opacity-80">
                    <FolderKanban className="h-3 w-3" />
                    {post.project.title}
                  </Badge>
                </Link>
              )}
            </div>

            <Link href={`/updates/${post.slug}`}>
              <h3 className="mt-2 text-lg font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                {post.title}
              </h3>
            </Link>

            {post.excerpt && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                {post.excerpt}
              </p>
            )}
          </div>

          <div className="mt-4">
            <Link
              href={`/updates/${post.slug}`}
              className="text-xs font-semibold text-primary hover:underline"
            >
              Đọc bài viết →
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
