import Link from 'next/link';
import { ExternalLink, Pencil, Plus, Star } from 'lucide-react';
import { DeleteActionButton } from '@/components/admin/delete-action-button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { deleteProject } from '@/lib/actions/projects';
import { requireAdmin } from '@/lib/auth/require-admin';
import type { ProjectStatus } from '@/types/database';

const STATUS_BADGE: Record<
  ProjectStatus,
  { label: string; variant: 'warning' | 'success' | 'secondary' }
> = {
  in_progress: { label: 'Đang làm', variant: 'warning' },
  completed: { label: 'Hoàn thành', variant: 'success' },
  archived: { label: 'Lưu trữ', variant: 'secondary' },
};

export default async function AdminProjectsPage() {
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .order('featured', { ascending: false })
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Quản lý Danh mục Dự án
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Thêm, chỉnh sửa, sắp xếp thứ tự ưu tiên (sort_order) và quản lý ảnh bìa dự án.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" />
          Thêm Dự án mới
        </Link>
      </div>

      <Card className="overflow-hidden">
        {!projects || projects.length === 0 ? (
          <div className="py-16 text-center text-sm text-muted-foreground">
            Chưa có dự án nào. Hãy nhấn &ldquo;Thêm Dự án mới&rdquo; để bắt đầu.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Dự án</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-center">Thứ tự</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {projects.map((project) => {
                  const st =
                    STATUS_BADGE[project.status] ?? STATUS_BADGE.in_progress;
                  return (
                    <tr key={project.id} className="hover:bg-muted/20">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2 font-semibold text-foreground">
                          <span>{project.title}</span>
                          {project.featured && (
                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          /projects/{project.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={st.variant}>{st.label}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-center font-mono text-xs">
                        {project.sort_order}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Xem
                          </Link>
                          <Link
                            href={`/admin/projects/${project.id}/edit`}
                            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary/10"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Sửa
                          </Link>
                          <DeleteActionButton
                            itemTitle={project.title}
                            onDelete={deleteProject.bind(null, project.id)}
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
