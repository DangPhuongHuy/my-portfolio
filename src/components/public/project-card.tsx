import Link from 'next/link';
import { ArrowUpRight, ExternalLink, FolderGit2, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { ProjectRow, ProjectStatus } from '@/types/database';

const STATUS_MAP: Record<
  ProjectStatus,
  { label: string; variant: 'warning' | 'success' | 'secondary' }
> = {
  in_progress: { label: 'Đang phát triển', variant: 'warning' },
  completed: { label: 'Hoàn thành', variant: 'success' },
  archived: { label: 'Lưu trữ', variant: 'secondary' },
};

export function ProjectCard({ project }: { project: ProjectRow }) {
  const statusInfo = STATUS_MAP[project.status] ?? STATUS_MAP.in_progress;

  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md">
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/9] w-full overflow-hidden bg-muted"
      >
        {project.cover_image ? (
          <img
            src={project.cover_image}
            alt={project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-primary/10 via-muted to-secondary text-muted-foreground">
            <FolderGit2 className="h-10 w-10 opacity-40" />
          </div>
        )}

        <div className="absolute left-3 top-3 flex items-center gap-1.5">
          <Badge variant={statusInfo.variant} className="backdrop-blur-sm bg-background/85">
            {statusInfo.label}
          </Badge>
          {project.featured && (
            <Badge variant="default" className="gap-1 backdrop-blur-sm bg-background/85">
              <Star className="h-3 w-3 fill-current" />
              Nổi bật
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link href={`/projects/${project.slug}`} className="group/title">
          <h3 className="flex items-center justify-between gap-2 text-lg font-bold tracking-tight text-foreground group-hover/title:text-primary">
            <span>{project.title}</span>
            <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover/title:-translate-y-0.5 group-hover/title:translate-x-0.5" />
          </h3>
        </Link>

        {project.summary && (
          <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {project.summary}
          </p>
        )}

        {project.tech_stack.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border/60 pt-4 text-xs font-medium">
          <Link
            href={`/projects/${project.slug}`}
            className="text-primary hover:underline"
          >
            Xem chi tiết & Devlog →
          </Link>

          <div className="ml-auto flex items-center gap-3">
            {project.demo_url && (
              <a
                href={project.demo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <span>Demo</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            {project.repo_url && (
              <a
                href={project.repo_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
              >
                <span>Source</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
