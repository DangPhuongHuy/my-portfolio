'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { removeOrphanedMedia } from '@/lib/storage';
import { profileSchema } from '@/lib/validations';
import type { Json } from '@/types/database';

export async function updateProfile(rawInput: unknown) {
  const { supabase } = await requireAdmin();

  const parsed = profileSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      error: 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại các trường thông tin.',
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { data: existing } = await supabase
    .from('profile')
    .select('avatar_url')
    .eq('id', 1)
    .maybeSingle();

  const payload = {
    id: 1,
    full_name: parsed.data.full_name,
    headline: parsed.data.headline || null,
    avatar_url: parsed.data.avatar_url,
    bio: parsed.data.bio || null,
    education: parsed.data.education as unknown as Json,
    social_links: parsed.data.social_links as unknown as Json,
  };

  const { error } = await supabase
    .from('profile')
    .upsert(payload, { onConflict: 'id' });

  if (error) {
    return { error: error.message };
  }

  // Don anh dai dien cu tren Storage neu Admin thay anh moi hoac go anh
  if (existing?.avatar_url && existing.avatar_url !== parsed.data.avatar_url) {
    await removeOrphanedMedia(supabase, [existing.avatar_url]);
  }

  revalidatePath('/');
  revalidatePath('/admin');
  revalidatePath('/admin/profile');

  return { success: true };
}
