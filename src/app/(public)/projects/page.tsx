import type { Metadata } from 'next';
import { ProjectFilterGrid } from '@/components/public/project-filter-grid';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import type { ProjectRow } from '@/types/database';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Danh mục Dự án',
  description:
    'Tổng hợp các dự án phần mềm cá nhân kèm mã nguồn, bản chạy thử và nhật ký phát triển (Devlog).',
};

export default async function ProjectsPage() {
  let projects: ProjectRow[] = [];

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();
    const { data } = await supabase
      .from('projects')
      .select('*')
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    projects = data ?? [];
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-6 py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-foreground">
          Danh mục Dự án
        </h1>
        <p className="text-muted-foreground">
          Các sản phẩm công nghệ đã và đang xây dựng. Bấm vào từng dự án để đọc kiến trúc chi tiết và chuỗi bài Devlog đi kèm.
        </p>
      </div>

      <ProjectFilterGrid projects={projects} />
    </div>
  );
}
