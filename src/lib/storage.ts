import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export const MEDIA_BUCKET = 'portfolio-media';
const PUBLIC_BUCKET_MARKER = `/storage/v1/object/public/${MEDIA_BUCKET}/`;

/**
 * Trich xuat duong dan object ben trong bucket 'portfolio-media' tu public URL
 */
export function extractStoragePath(url: string | null | undefined): string | null {
  if (!url) return null;
  const idx = url.indexOf(PUBLIC_BUCKET_MARKER);
  if (idx === -1) return null;
  const rawPath = url.slice(idx + PUBLIC_BUCKET_MARKER.length).split('?')[0];
  try {
    return decodeURIComponent(rawPath);
  } catch {
    return rawPath;
  }
}

/**
 * Trich xuat tat ca duong dan anh thuoc portfolio-media xuat hien trong noi dung Markdown
 */
export function extractMarkdownStoragePaths(markdown: string | null | undefined): string[] {
  if (!markdown) return [];
  const regex = /https?:\/\/[^\s)"']+\/storage\/v1\/object\/public\/portfolio-media\/[^\s)"']+/g;
  const matches = markdown.match(regex) ?? [];
  const paths = matches
    .map((url) => extractStoragePath(url))
    .filter((p): p is string => Boolean(p));
  return Array.from(new Set(paths));
}

/**
 * Xoa anh cu (orphaned files) tren Supabase Storage khi Admin thay anh hoac xoa ban ghi
 */
export async function removeOrphanedMedia(
  supabase: SupabaseClient<Database>,
  urlsOrPathsToRemove: Array<string | null | undefined>
) {
  const paths = Array.from(
    new Set(
      urlsOrPathsToRemove
        .map((item) => {
          if (!item) return null;
          return item.startsWith('http') ? extractStoragePath(item) : item;
        })
        .filter((p): p is string => Boolean(p))
    )
  );

  if (paths.length === 0) return;

  await supabase.storage.from(MEDIA_BUCKET).remove(paths);
}
