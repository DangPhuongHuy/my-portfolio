import { ProfileForm } from '@/components/admin/profile-form';
import { requireAdmin } from '@/lib/auth/require-admin';
import { parseEducationList, parseSocialLinks } from '@/lib/utils';

export default async function AdminProfilePage() {
  const { supabase } = await requireAdmin({ redirectOnFail: true });

  const { data: profile } = await supabase
    .from('profile')
    .select('*')
    .eq('id', 1)
    .maybeSingle();

  const initialData = {
    full_name: profile?.full_name ?? '',
    headline: profile?.headline ?? '',
    avatar_url: profile?.avatar_url ?? '',
    bio: profile?.bio ?? '',
    education: parseEducationList(profile?.education),
    social_links: parseSocialLinks(profile?.social_links),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Quản lý Hồ sơ Cá nhân
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Dữ liệu lưu tại dòng duy nhất (id = 1) của bảng profile. Mọi thay đổi sẽ tự động làm mới trang chủ ngay lập tức.
        </p>
      </div>

      <ProfileForm initialData={initialData} />
    </div>
  );
}
