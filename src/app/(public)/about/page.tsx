import { MarkdownRenderer } from '@/components/public/markdown-renderer';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import type { ProfileRow } from '@/types/database';

export const revalidate = 3600;

export default async function AboutPage() {
  let profile: ProfileRow | null = null;

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();
    const { data } = await supabase
      .from('profile')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    profile = data;
  }

  const fullName = profile?.full_name || 'About Me';
  const headline = profile?.headline || '';
  const bio =
    profile?.bio ||
    'Hệ thống đã khởi tạo thành công. Hãy truy cập `/admin/profile` để cập nhật About Me, Kinh nghiệm làm việc và Thông tin liên hệ của bạn.';

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-14">
      <div className="space-y-2">
        <h1 className="font-pixel text-2xl font-bold text-primary sm:text-3xl">
          &gt; About Me
        </h1>
        <p className="text-sm text-muted-foreground">
          Hồ sơ nhân vật &amp; đôi lời giới thiệu bản thân.
        </p>
      </div>

      <div className="retro-box space-y-5 p-6">
        <div className="flex items-center gap-4 border-b-2 border-dashed border-border/50 pb-4">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={fullName}
              className="h-16 w-16 border-2 border-border object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center border-2 border-border bg-primary font-pixel text-xl font-bold text-primary-foreground">
              {fullName.charAt(0).toUpperCase()}
            </div>
          )}
          <div>
            <h2 className="font-pixel text-lg font-bold text-foreground">
              {fullName}
            </h2>
            {headline && (
              <p className="text-xs font-semibold text-secondary">{headline}</p>
            )}
          </div>
        </div>

        <div className="text-sm leading-relaxed text-foreground/90">
          <MarkdownRenderer content={bio} />
        </div>
      </div>
    </div>
  );
}
