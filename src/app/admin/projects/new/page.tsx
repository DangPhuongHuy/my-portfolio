import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ProjectForm } from '@/components/admin/project-form';
import { requireAdmin } from '@/lib/auth/require-admin';

export default async function NewProjectPage() {
  await requireAdmin({ redirectOnFail: true });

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
          Thêm Dự án mới
        </h1>
      </div>

      <ProjectForm />
    </div>
  );
}
