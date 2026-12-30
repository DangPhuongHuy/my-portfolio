'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { MEDIA_BUCKET } from '@/lib/storage';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB theo gioi han Storage Bucket

/**
 * Nen anh sang dinh dang WebP (chat luong 82%, chieu rong toi da 1600px) ngay tren trinh duyet
 * va tai truc tiep len Supabase Storage bucket 'portfolio-media'
 */
export async function compressAndUploadImage(
  file: File,
  folder: 'avatars' | 'projects' | 'posts'
): Promise<string> {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Chỉ chấp nhận định dạng ảnh JPG, PNG, WebP hoặc GIF.');
  }

  let uploadBlob: Blob = file;
  let ext = 'webp';

  // Giu nguyen GIF dong; cac anh tinh chuyen sang WebP nen gon
  if (file.type === 'image/gif') {
    ext = 'gif';
  } else {
    uploadBlob = await convertImageToWebp(file, 1600, 0.82);
  }

  if (uploadBlob.size > MAX_UPLOAD_BYTES) {
    throw new Error('Kích thước ảnh sau khi nén vượt quá giới hạn 5MB.');
  }

  const supabase = createBrowserSupabaseClient();
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  const filePath = `${folder}/${Date.now()}-${randomSuffix}.${ext}`;

  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(filePath, uploadBlob, {
      contentType: ext === 'gif' ? 'image/gif' : 'image/webp',
      upsert: false,
    });

  if (error) {
    throw new Error(`Tải ảnh thất bại: ${error.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(filePath);
  return data.publicUrl;
}

function convertImageToWebp(
  file: File,
  maxWidth: number,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      let { width, height } = img;
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Trình duyệt không hỗ trợ xử lý Canvas.'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error('Không thể nén ảnh sang WebP.'));
            return;
          }
          resolve(blob);
        },
        'image/webp',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Không thể đọc file ảnh đã chọn.'));
    };

    img.src = objectUrl;
  });
}

export function ImageUploader({
  label,
  folder,
  value,
  onChange,
  aspectClass = 'aspect-[16/9]',
}: {
  label: string;
  folder: 'avatars' | 'projects' | 'posts';
  value: string;
  onChange: (url: string) => void;
  aspectClass?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const publicUrl = await compressAndUploadImage(file, folder);
      onChange(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi tải ảnh lên');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">{label}</label>

      {value ? (
        <div className="relative inline-block overflow-hidden rounded-xl border border-border bg-muted">
          <img
            src={value}
            alt={label}
            className={`object-cover ${
              folder === 'avatars' ? 'h-32 w-32 rounded-xl' : `w-full max-w-md ${aspectClass}`
            }`}
          />
          <div className="mt-2 flex items-center gap-2 p-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              Đổi ảnh khác
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              disabled={uploading}
              onClick={() => onChange('')}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Gỡ ảnh
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex w-full max-w-md flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 px-6 py-8 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
        >
          {uploading ? (
            <>
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <span>Đang nén WebP & tải lên Storage...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-6 w-6" />
              <span className="font-medium">Bấm để chọn ảnh tải lên</span>
              <span className="text-xs">Tự động nén WebP • Tối đa 5MB (JPG, PNG, WebP, GIF)</span>
            </>
          )}
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
      />

      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}
