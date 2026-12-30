'use client';

import { useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Bold,
  Code,
  Columns2,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  Loader2,
  PenLine,
} from 'lucide-react';
import { compressAndUploadImage } from '@/components/admin/image-uploader';

export function MarkdownEditor({
  value,
  onChange,
  folder = 'posts',
  minRows = 18,
}: {
  value: string;
  onChange: (next: string) => void;
  folder?: 'posts' | 'projects';
  minRows?: number;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [viewMode, setViewMode] = useState<'split' | 'write' | 'preview'>('split');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function insertAtCursor(before: string, after = '', placeholder = '') {
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${before}${placeholder}${after}`);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || placeholder;
    const nextValue =
      value.slice(0, start) + before + selected + after + value.slice(end);

    onChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  }

  async function handleInlineImageUpload(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploadingImage(true);
    try {
      const url = await compressAndUploadImage(file, folder);
      const altName = file.name.replace(/\.[^/.]+$/, '');
      insertAtCursor(`\n![${altName}](${url})\n`);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Không thể tải ảnh chèn vào bài'
      );
    } finally {
      setUploadingImage(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            title="Tiêu đề H2"
            onClick={() => insertAtCursor('## ', '', 'Tiêu đề mục')}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Heading2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="In đậm"
            onClick={() => insertAtCursor('**', '**', 'chữ đậm')}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="In nghiêng"
            onClick={() => insertAtCursor('*', '*', 'chữ nghiêng')}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Chèn liên kết"
            onClick={() => insertAtCursor('[', '](https://)', 'văn bản liên kết')}
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LinkIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Khối mã nguồn (Code Block)"
            onClick={() =>
              insertAtCursor('\n```ts\n', '\n```\n', '// Viết code tại đây')
            }
            className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Code className="h-4 w-4" />
          </button>

          <span className="mx-1 h-4 w-px bg-border" />

          <button
            type="button"
            disabled={uploadingImage}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:bg-muted disabled:opacity-50"
          >
            {uploadingImage ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5 text-primary" />
            )}
            <span>Chèn ảnh WebP</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleInlineImageUpload}
            className="hidden"
          />
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-muted p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode('write')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              viewMode === 'write'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <PenLine className="h-3.5 w-3.5" />
            Soạn
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`hidden md:inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              viewMode === 'split'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" />
            2 Cột
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
              viewMode === 'preview'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Xem trước
          </button>
        </div>
      </div>

      {uploadError && (
        <div className="border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-xs text-destructive">
          {uploadError}
        </div>
      )}

      <div
        className={`grid ${
          viewMode === 'split'
            ? 'md:grid-cols-2 md:divide-x md:divide-border'
            : 'grid-cols-1'
        }`}
      >
        {viewMode !== 'preview' && (
          <div className="flex flex-col">
            <textarea
              ref={textareaRef}
              rows={minRows}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Viết nội dung bằng cú pháp Markdown (hỗ trợ bảng GFM, checklist, chèn ảnh và khung code ```ts ... ```)..."
              className="w-full flex-1 resize-y bg-background p-4 font-mono text-sm leading-relaxed text-foreground focus:outline-none"
            />
          </div>
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            className={`${
              viewMode === 'split' ? 'hidden md:block' : 'block'
            } max-h-[640px] overflow-y-auto bg-muted/15 p-5`}
          >
            {value.trim().length === 0 ? (
              <p className="text-sm italic text-muted-foreground">
                Bản xem trước trực tiếp (Live Preview) sẽ hiển thị tại đây...
              </p>
            ) : (
              <div className="prose prose-sm prose-slate max-w-none dark:prose-invert">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {value}
                </ReactMarkdown>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
