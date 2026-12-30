'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { extractMarkdownStoragePaths, removeOrphanedMedia } from '@/lib/storage';
import { postSchema } from '@/lib/validations';

export async function createPost(rawInput: unknown) {
  const { supabase } = await requireAdmin();

  const parsed = postSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: 'Dữ liệu bài viết chưa hợp lệ. Vui lòng kiểm tra lại.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { error } = await supabase.from('posts').insert({
    ...parsed.data,
    excerpt: parsed.data.excerpt || null,
  });

  if (error) {
    if (error.code === '23505') {
      return { error: 'Slug bài viết đã tồn tại. Vui lòng đổi slug khác.' };
    }
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/updates');
  revalidatePath(`/updates/${parsed.data.slug}`);
  revalidatePath('/projects');
  if (parsed.data.project_id) {
    const { data: proj } = await supabase
      .from('projects')
      .select('slug')
      .eq('id', parsed.data.project_id)
      .maybeSingle();
    if (proj?.slug) revalidatePath(`/projects/${proj.slug}`);
  }
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/posts');

  return { success: true };
}

export async function updatePost(id: string, rawInput: unknown) {
  const { supabase } = await requireAdmin();

  const parsed = postSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: 'Dữ liệu bài viết chưa hợp lệ. Vui lòng kiểm tra lại.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: existing, error: fetchErr } = await supabase
    .from('posts')
    .select('slug, cover_image, content, project_id')
    .eq('id', id)
    .single();

  if (fetchErr || !existing) {
    return { error: 'Không tìm thấy bài viết cần cập nhật.' };
  }

  const { error } = await supabase
    .from('posts')
    .update({
      ...parsed.data,
      excerpt: parsed.data.excerpt || null,
    })
    .eq('id', id);

  if (error) {
    if (error.code === '23505') {
      return { error: 'Slug bài viết đã tồn tại. Vui lòng đổi slug khác.' };
    }
    return { error: error.message };
  }

  // Don anh bia cu + cac anh inline trong Markdown da bi xoa khoi bai viet
  const filesToDelete: string[] = [];
  if (existing.cover_image && existing.cover_image !== parsed.data.cover_image) {
    filesToDelete.push(existing.cover_image);
  }
  const oldInlinePaths = extractMarkdownStoragePaths(existing.content);
  const newInlineSet = new Set(extractMarkdownStoragePaths(parsed.data.content));
  for (const oldPath of oldInlinePaths) {
    if (!newInlineSet.has(oldPath)) {
      filesToDelete.push(oldPath);
    }
  }
  if (filesToDelete.length > 0) {
    await removeOrphanedMedia(supabase, filesToDelete);
  }

  revalidatePath('/');
  revalidatePath('/updates');
  revalidatePath(`/updates/${existing.slug}`);
  revalidatePath(`/updates/${parsed.data.slug}`);
  revalidatePath('/projects');

  const projectIds = Array.from(
    new Set([existing.project_id, parsed.data.project_id].filter(Boolean))
  ) as string[];
  if (projectIds.length > 0) {
    const { data: projs } = await supabase
      .from('projects')
      .select('slug')
      .in('id', projectIds);
    (projs ?? []).forEach((p) => revalidatePath(`/projects/${p.slug}`));
  }

  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/posts');

  return { success: true };
}

export async function togglePostPublish(id: string, isPublished: boolean) {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from('posts')
    .select('slug, project_id')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase
    .from('posts')
    .update({ is_published: isPublished })
    .eq('id', id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/updates');
  if (existing?.slug) {
    revalidatePath(`/updates/${existing.slug}`);
  }
  if (existing?.project_id) {
    const { data: proj } = await supabase
      .from('projects')
      .select('slug')
      .eq('id', existing.project_id)
      .maybeSingle();
    if (proj?.slug) revalidatePath(`/projects/${proj.slug}`);
  }
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/posts');

  return { success: true };
}

export async function deletePost(id: string) {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from('posts')
    .select('slug, cover_image, content, project_id')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase.from('posts').delete().eq('id', id);
  if (error) {
    return { error: error.message };
  }

  const filesToDelete: string[] = [];
  if (existing?.cover_image) filesToDelete.push(existing.cover_image);
  if (existing?.content) {
    filesToDelete.push(...extractMarkdownStoragePaths(existing.content));
  }
  if (filesToDelete.length > 0) {
    await removeOrphanedMedia(supabase, filesToDelete);
  }

  revalidatePath('/');
  revalidatePath('/updates');
  if (existing?.slug) {
    revalidatePath(`/updates/${existing.slug}`);
  }
  if (existing?.project_id) {
    const { data: proj } = await supabase
      .from('projects')
      .select('slug')
      .eq('id', existing.project_id)
      .maybeSingle();
    if (proj?.slug) revalidatePath(`/projects/${proj.slug}`);
  }
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/posts');

  return { success: true };
}
