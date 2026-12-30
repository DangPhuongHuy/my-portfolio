import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ProjectForm } from '@/components/admin/project-form';
import { requireAdmin } from '@/lib/auth/require-admin';

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/projects"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Quay lại Danh sách Dự án
        </Link>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">
          Chỉnh sửa Dự án: {project.title}
        </h1>
      </div>

      <ProjectForm project={project} />
    </div>
  );
}
