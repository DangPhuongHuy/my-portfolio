'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Save, X } from 'lucide-react';
import { ImageUploader } from '@/components/admin/image-uploader';
import { MarkdownEditor } from '@/components/admin/markdown-editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createProject, updateProject } from '@/lib/actions/projects';
import { slugifyVietnamese } from '@/lib/utils';
import type { ProjectRow, ProjectStatus } from '@/types/database';

export function ProjectForm({ project }: { project?: ProjectRow }) {
  const router = useRouter();
  const isEdit = Boolean(project);

  const [title, setTitle] = useState(project?.title ?? '');
  const [slug, setSlug] = useState(project?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(project));
  const [summary, setSummary] = useState(project?.summary ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [coverImage, setCoverImage] = useState(project?.cover_image ?? '');
  const [techInput, setTechInput] = useState('');
  const [techStack, setTechStack] = useState<string[]>(
    project?.tech_stack ?? []
  );
  const [demoUrl, setDemoUrl] = useState(project?.demo_url ?? '');
  const [repoUrl, setRepoUrl] = useState(project?.repo_url ?? '');
  const [status, setStatus] = useState<ProjectStatus>(
    project?.status ?? 'in_progress'
  );
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [sortOrder, setSortOrder] = useState<number>(project?.sort_order ?? 0);

  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugManuallyEdited) {
      setSlug(slugifyVietnamese(nextTitle));
    }
  }

  function addTechTag() {
    const cleaned = techInput.trim();
    if (!cleaned) return;
    if (!techStack.includes(cleaned)) {
      setTechStack([...techStack, cleaned]);
    }
    setTechInput('');
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const payload = {
        title,
        slug,
        summary,
        description,
        cover_image: coverImage,
        tech_stack: techStack,
        demo_url: demoUrl,
        repo_url: repoUrl,
        status,
        featured,
        sort_order: sortOrder,
      };

      const res =
        isEdit && project
          ? await updateProject(project.id, payload)
          : await createProject(payload);

      if (res.error) {
        setError(res.error);
        return;
      }

      router.push('/admin/projects');
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card className="p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Tên dự án *</label>
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="VD: Hệ thống Portfolio Full-Stack"
              required
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-sm font-medium">Slug đường dẫn *</label>
              <button
                type="button"
                onClick={() => {
                  setSlug(slugifyVietnamese(title));
                  setSlugManuallyEdited(false);
                }}
                className="text-xs text-primary hover:underline"
              >
                Tạo lại từ tên
              </button>
            </div>
            <Input
              value={slug}
              onChange={(e) => {
                setSlug(slugifyVietnamese(e.target.value));
                setSlugManuallyEdited(true);
              }}
              placeholder="he-thong-portfolio-full-stack"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Mô tả ngắn (Summary — tối đa 300 ký tự)
          </label>
          <textarea
            rows={2}
            maxLength={300}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Tóm tắt bài toán và giá trị cốt lõi của dự án hiển thị trên thẻ ngoài danh sách..."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <ImageUploader
          label="Ảnh bìa dự án (Cover Image)"
          folder="projects"
          value={coverImage}
          onChange={setCoverImage}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Trạng thái</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="in_progress">Đang phát triển</option>
              <option value="completed">Hoàn thành</option>
              <option value="archived">Lưu trữ</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Thứ tự ưu tiên (sort_order)
            </label>
            <Input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(Number(e.target.value))}
            />
            <p className="mt-1 text-xs text-muted-foreground">
              Số nhỏ hơn sẽ xếp lên trước (0, 1, 2...).
            </p>
          </div>

          <div className="flex items-center pt-6">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
              />
              <span>Ghim làm Dự án nổi bật trên Trang chủ</span>
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Công nghệ sử dụng (Tech Stack)
          </label>
          <div className="flex gap-2">
            <Input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addTechTag();
                }
              }}
              placeholder="Nhập tên công nghệ (VD: Next.js, Supabase) rồi nhấn Enter"
            />
            <Button type="button" variant="outline" onClick={addTechTag}>
              Thêm thẻ
            </Button>
          </div>
          {techStack.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {techStack.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() =>
                      setTechStack(techStack.filter((t) => t !== tag))
                    }
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Link chạy thử (Live Demo URL)
            </label>
            <Input
              type="url"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://my-app.vercel.app"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Link mã nguồn (GitHub Repo URL)
            </label>
            <Input
              type="url"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              placeholder="https://github.com/username/repo"
            />
          </div>
        </div>
      </Card>

      <div className="space-y-2">
        <label className="block text-sm font-medium">
          Mô tả kỹ thuật chi tiết (Markdown)
        </label>
        <MarkdownEditor
          value={description}
          onChange={setDescription}
          folder="projects"
          minRows={14}
        />
      </div>

      <div className="flex items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/admin/projects')}
        >
          Hủy
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {isEdit ? 'Cập nhật Dự án' : 'Tạo Dự án mới'}
        </Button>
      </div>
    </form>
  );
}
