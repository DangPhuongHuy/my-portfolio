import { GraduationCap } from 'lucide-react';
import type { EducationItem } from '@/types/database';

export function EducationTimeline({ items }: { items: EducationItem[] }) {
  if (items.length === 0) return null;

  return (
    <div className="relative space-y-6 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-border">
      {items.map((edu, idx) => (
        <div key={`${edu.school}-${idx}`} className="relative pl-10">
          <span className="absolute left-0 top-1 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-primary shadow-sm">
            <GraduationCap className="h-4 w-4" />
          </span>
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-base font-semibold text-foreground">
                {edu.school}
              </h3>
              <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                {edu.start_year}
                {edu.end_year ? ` — ${edu.end_year}` : ' — Hiện tại'}
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-primary">
              {edu.degree}
              {edu.field ? ` • ${edu.field}` : ''}
            </p>
            {edu.description && (
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {edu.description}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
