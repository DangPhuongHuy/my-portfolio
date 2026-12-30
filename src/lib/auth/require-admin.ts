import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export async function requireAdmin(options?: { redirectOnFail?: boolean }) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  const isValidAdmin =
    !error &&
    user !== null &&
    Boolean(process.env.ADMIN_USER_ID) &&
    user.id === process.env.ADMIN_USER_ID;

  if (!isValidAdmin) {
    if (options?.redirectOnFail) redirect('/login');
    throw new Error('Unauthorized: Chỉ quản trị viên mới có quyền thao tác.');
  }

  // Kiem tra them MFA (AAL2) neu tai khoan Admin da kich hoat TOTP 2 lop
  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
    if (options?.redirectOnFail) redirect('/login?mfa=required');
    throw new Error('Unauthorized: Vui lòng hoàn tất xác thực 2 lớp (MFA).');
  }

  return { supabase, user };
}
