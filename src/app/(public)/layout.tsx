import { Footer } from '@/components/public/footer';
import { Navbar } from '@/components/public/navbar';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import { parseSocialLinks } from '@/lib/utils';

export const revalidate = 3600;

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let ownerName = 'Portfolio';
  let socialLinks = parseSocialLinks(null);

  if (isSupabaseConfigured()) {
    const supabase = createPublicSupabaseClient();
    const { data: profile } = await supabase
      .from('profile')
      .select('full_name, social_links')
      .eq('id', 1)
      .maybeSingle();

    if (profile) {
      ownerName = profile.full_name;
      socialLinks = parseSocialLinks(profile.social_links);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar ownerName={ownerName} />
      <main className="flex-1">{children}</main>
      <Footer ownerName={ownerName} socialLinks={socialLinks} />
    </div>
  );
}
