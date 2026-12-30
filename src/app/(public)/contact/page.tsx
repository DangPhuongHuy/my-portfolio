import { ExternalLink } from 'lucide-react';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import { parseSocialLinks } from '@/lib/utils';

export const revalidate = 3600;

export default async function ContactPage() {
  let socialLinks = parseSocialLinks(null);

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();
    const { data } = await supabase
      .from('profile')
      .select('social_links')
      .eq('id', 1)
      .maybeSingle();

    if (data) {
      socialLinks = parseSocialLinks(data.social_links);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-14">
      <div className="space-y-2">
        <h1 className="font-pixel text-2xl font-bold text-primary sm:text-3xl">
          &gt; Contact
        </h1>
        <p className="text-sm text-muted-foreground">
          Kết nối trực tiếp qua điện thoại, Gmail hoặc các mạng xã hội bên dưới.
        </p>
      </div>

      {socialLinks.length === 0 ? (
        <div className="retro-box p-6 text-sm text-muted-foreground">
          Chưa có thông tin liên hệ. Vào /admin/profile để thêm số điện thoại,
          Gmail và các đường link.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {socialLinks.map((link, idx) => (
            <a
              key={`${link.platform}-${idx}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="retro-btn flex items-center justify-between bg-card p-4 hover:bg-muted"
            >
              <div className="min-w-0 pr-3">
                <p className="font-pixel text-sm font-bold text-primary">
                  &gt; {link.label || link.platform}
                </p>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {link.url}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 shrink-0 text-primary" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
