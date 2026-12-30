'use client';

import { useMemo, useState } from 'react';
import { ProjectCard } from '@/components/public/project-card';
import { cn } from '@/lib/utils';
import type { ProjectRow, ProjectStatus } from '@/types/database';

const STATUS_FILTERS: Array<{ value: 'all' | ProjectStatus; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'in_progress', label: 'Đang phát triển' },
  { value: 'completed', label: 'Hoàn thành' },
  { value: 'archived', label: 'Lưu trữ' },
];

export function ProjectFilterGrid({ projects }: { projects: ProjectRow[] }) {
  const [statusFilter, setStatusFilter] = useState<'all' | ProjectStatus>('all');
  const [techFilter, setTechFilter] = useState<string>('all');

  const allTechTags = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) => {
      p.tech_stack.forEach((t) => {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      });
    });
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [projects]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      const matchStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchTech =
        techFilter === 'all' || p.tech_stack.includes(techFilter);
      return matchStatus && matchTech;
    });
  }, [projects, statusFilter, techFilter]);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5">
          {STATUS_FILTERS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                statusFilter === tab.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {allTechTags.length > 0 && (
          <div className="flex items-center gap-2">
            <label
              htmlFor="tech-filter"
              className="text-xs font-medium text-muted-foreground whitespace-nowrap"
            >
              Công nghệ:
            </label>
            <select
              id="tech-filter"
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">Tất cả công nghệ</option>
              {allTechTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          Không có dự án nào khớp với bộ lọc hiện tại.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
