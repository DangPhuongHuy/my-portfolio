'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { removeOrphanedMedia } from '@/lib/storage';
import { projectSchema } from '@/lib/validations';

export async function createProject(rawInput: unknown) {
  const { supabase } = await requireAdmin();

  const parsed = projectSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: 'Dữ liệu dự án chưa hợp lệ. Vui lòng kiểm tra lại.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { error } = await supabase.from('projects').insert({
    ...parsed.data,
    summary: parsed.data.summary || null,
    description: parsed.data.description || null,
  });

  if (error) {
    if (error.code === '23505') {
      return { error: 'Slug dự án này đã tồn tại. Vui lòng chọn slug khác.' };
    }
    return { error: error.message };
  }

  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/projects');

  return { success: true };
}

export async function updateProject(id: string, rawInput: unknown) {
  const { supabase } = await requireAdmin();

  const parsed = projectSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: 'Dữ liệu dự án chưa hợp lệ. Vui lòng kiểm tra lại.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: existing, error: fetchErr } = await supabase
    .from('projects')
    .select('slug, cover_image')
    .eq('id', id)
    .single();

  if (fetchErr || !existing) {
    return { error: 'Không tìm thấy dự án cần cập nhật.' };
  }

  const { error } = await supabase
    .from('projects')
    .update({
      ...parsed.data,
      summary: parsed.data.summary || null,
      description: parsed.data.description || null,
    })
    .eq('id', id);

  if (error) {
    if (error.code === '23505') {
      return { error: 'Slug dự án này đã tồn tại. Vui lòng chọn slug khác.' };
    }
    return { error: error.message };
  }

  if (existing.cover_image && existing.cover_image !== parsed.data.cover_image) {
    await removeOrphanedMedia(supabase, [existing.cover_image]);
  }

  revalidatePath('/');
  revalidatePath('/projects');
  revalidatePath(`/projects/${existing.slug}`);
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath('/updates');
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/projects');

  return { success: true };
}

export async function deleteProject(id: string) {
  const { supabase } = await requireAdmin();

  const { data: existing } = await supabase
    .from('projects')
    .select('slug, cover_image')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) {
    return { error: error.message };
  }

  if (existing?.cover_image) {
    await removeOrphanedMedia(supabase, [existing.cover_image]);
  }

  revalidatePath('/');
  revalidatePath('/projects');
  if (existing?.slug) {
    revalidatePath(`/projects/${existing.slug}`);
  }
  revalidatePath('/updates');
  revalidatePath('/sitemap.xml');
  revalidatePath('/admin');
  revalidatePath('/admin/projects');

  return { success: true };
}
