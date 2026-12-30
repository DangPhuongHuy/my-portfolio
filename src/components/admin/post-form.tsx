'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Globe, Loader2, RotateCcw, Save } from 'lucide-react';
import { ImageUploader } from '@/components/admin/image-uploader';
import { MarkdownEditor } from '@/components/admin/markdown-editor';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { createPost, updatePost } from '@/lib/actions/posts';
import { slugifyVietnamese } from '@/lib/utils';
import type { PostRow } from '@/types/database';

interface DraftBackup {
  title: string;
  slug: string;
  projectId: string;
  excerpt: string;
  content: string;
  coverImage: string;
  savedAt: string;
}

export function PostForm({
  post,
  projects,
}: {
  post?: PostRow;
  projects: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();
  const isEdit = Boolean(post);
  const storageKey = `portfolio_devlog_autosave_${post?.id ?? 'new'}`;

  const [title, setTitle] = useState(post?.title ?? '');
  const [slug, setSlug] = useState(post?.slug ?? '');
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(Boolean(post));
  const [projectId, setProjectId] = useState(post?.project_id ?? '');
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? '');
  const [content, setContent] = useState(post?.content ?? '');
  const [coverImage, setCoverImage] = useState(post?.cover_image ?? '');
  const [isPublished, setIsPublished] = useState(post?.is_published ?? false);

  const [restorableDraft, setRestorableDraft] = useState<DraftBackup | null>(
    null
  );
  const [lastAutoSaveTime, setLastAutoSaveTime] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Kiem tra ban nhap tu luu trong localStorage khi mo trang
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as DraftBackup;
      if (
        parsed.content &&
        (parsed.content !== (post?.content ?? '') ||
          parsed.title !== (post?.title ?? ''))
      ) {
        setRestorableDraft(parsed);
      }
    } catch {
      // Ignore corrupt localStorage entries
    }
  }, [storageKey, post?.content, post?.title]);

  // Tu dong luu tam vao localStorage sau 1.2s moi khi go bai
  useEffect(() => {
    if (!title && !content) return;
    const timer = setTimeout(() => {
      try {
        const snapshot: DraftBackup = {
          title,
          slug,
          projectId,
          excerpt,
          content,
          coverImage,
          savedAt: new Date().toLocaleTimeString('vi-VN'),
        };
        localStorage.setItem(storageKey, JSON.stringify(snapshot));
        setLastAutoSaveTime(snapshot.savedAt);
      } catch {
        // Ignore storage quota errors
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [title, slug, projectId, excerpt, content, coverImage, storageKey]);

  function restoreFromLocal() {
    if (!restorableDraft) return;
    setTitle(restorableDraft.title);
    setSlug(restorableDraft.slug);
    setProjectId(restorableDraft.projectId);
    setExcerpt(restorableDraft.excerpt);
    setContent(restorableDraft.content);
    setCoverImage(restorableDraft.coverImage);
    setRestorableDraft(null);
  }

  function discardLocalBackup() {
    localStorage.removeItem(storageKey);
    setRestorableDraft(null);
  }

  function handleTitleChange(nextTitle: string) {
    setTitle(nextTitle);
    if (!slugManuallyEdited) {
      setSlug(slugifyVietnamese(nextTitle));
    }
  }

  function submitWithPublishState(targetPublishState: boolean) {
    setError(null);
    setIsPublished(targetPublishState);

    startTransition(async () => {
      const payload = {
        title,
        slug,
        project_id: projectId || null,
        excerpt,
        content,
        cover_image: coverImage,
        is_published: targetPublishState,
      };

      const res =
        isEdit && post
          ? await updatePost(post.id, payload)
          : await createPost(payload);

      if (res.error) {
        setError(res.error);
        return;
      }

      localStorage.removeItem(storageKey);
      router.push('/admin/posts');
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submitWithPublishState(isPublished);
      }}
      className="space-y-6"
    >
      {restorableDraft && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm">
          <div className="flex items-center gap-2 text-amber-800 dark:text-amber-200">
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>
              Tìm thấy bản soạn dở tự lưu lúc{' '}
              <strong>{restorableDraft.savedAt}</strong> trên trình duyệt.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={restoreFromLocal}
            >
              Khôi phục nội dung
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={discardLocalBackup}
            >
              Bỏ qua
            </Button>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <Card className="p-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Tiêu đề bài cập nhật tiến độ *
            </label>
            <Input
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="VD: Nhật ký ngày 5 — Thiết kế RLS 4 lớp với Supabase"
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
                Tạo lại từ tiêu đề
              </button>
            </div>
            <Input
              value={slug}
              onChange={(e) => {
                setSlug(slugifyVietnamese(e.target.value));
                setSlugManuallyEdited(true);
              }}
              placeholder="nhat-ky-ngay-5-thiet-ke-rls-4-lop"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Gắn với Dự án (Tùy chọn)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">-- Không gắn dự án cụ thể --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center pt-6">
            <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-input text-primary focus:ring-ring"
              />
              <span>Công khai bài viết (bỏ chọn để Lưu nháp)</span>
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Đoạn tóm tắt ngắn (Excerpt — hiển thị ở thẻ bài viết & SEO)
          </label>
          <textarea
            rows={2}
            maxLength={350}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            placeholder="Tóm tắt ngắn gọn nội dung cập nhật trong bài Devlog này..."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <ImageUploader
          label="Ảnh bìa bài viết (Tùy chọn)"
          folder="posts"
          value={coverImage}
          onChange={setCoverImage}
        />
      </Card>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">
            Nội dung bài viết (Trình soạn thảo Markdown 2 cột) *
          </label>
          {lastAutoSaveTime && (
            <span className="text-xs text-muted-foreground">
              Đã tự lưu tạm vào trình duyệt lúc {lastAutoSaveTime}
            </span>
          )}
        </div>
        <MarkdownEditor
          value={content}
          onChange={setContent}
          folder="posts"
          minRows={20}
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push('/admin/posts')}
        >
          Hủy
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={isPending}
          onClick={() => submitWithPublishState(false)}
        >
          {isPending && !isPublished ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Lưu bản nháp
        </Button>
        <Button
          type="button"
          disabled={isPending}
          onClick={() => submitWithPublishState(true)}
        >
          {isPending && isPublished ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Globe className="h-4 w-4" />
          )}
          {isEdit && post?.is_published ? 'Cập nhật bài công khai' : 'Xuất bản công khai'}
        </Button>
      </div>
    </form>
  );
}
