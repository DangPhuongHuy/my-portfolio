import { EducationTimeline } from '@/components/public/education-timeline';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';
import { parseEducationList } from '@/lib/utils';
import type { ProfileRow } from '@/types/database';

export const revalidate = 3600;

export default async function ExperiencePage() {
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

  const education = parseEducationList(profile?.education);

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-6 py-14">
      <div className="space-y-2">
        <h1 className="font-pixel text-2xl font-bold text-primary sm:text-3xl">
          &gt; Experience
        </h1>
        <p className="text-sm text-muted-foreground">
          Quá trình công tác và kinh nghiệm làm việc thực tế.
        </p>
      </div>

      {education.length === 0 ? (
        <div className="border-2 border-dashed border-border bg-card/60 py-12 text-center text-sm text-muted-foreground">
          Chưa có kinh nghiệm làm việc nào. Vào /admin/profile để thêm nhé.
        </div>
      ) : (
        <div className="retro-box p-6">
          <EducationTimeline items={education} />
        </div>
      )}
    </div>
  );
}
