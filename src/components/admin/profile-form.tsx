'use client';

import { useState, useTransition } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { ImageUploader } from '@/components/admin/image-uploader';
import {
  EducationRepeater,
  SocialLinksRepeater,
} from '@/components/admin/repeater-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { updateProfile } from '@/lib/actions/profile';
import type { EducationItem, SocialLinkItem } from '@/types/database';

export interface ProfileFormInitialData {
  full_name: string;
  headline: string;
  avatar_url: string;
  bio: string;
  education: EducationItem[];
  social_links: SocialLinkItem[];
}

export function ProfileForm({
  initialData,
}: {
  initialData: ProfileFormInitialData;
}) {
  const [fullName, setFullName] = useState(initialData.full_name);
  const [headline, setHeadline] = useState(initialData.headline);
  const [avatarUrl, setAvatarUrl] = useState(initialData.avatar_url);
  const [bio, setBio] = useState(initialData.bio);
  const [education, setEducation] = useState<EducationItem[]>(
    initialData.education
  );
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(
    initialData.social_links
  );

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);

    startTransition(async () => {
      const res = await updateProfile({
        full_name: fullName,
        headline,
        avatar_url: avatarUrl,
        bio,
        education,
        social_links: socialLinks,
      });

      if (res.error) {
        setError(res.error);
      } else {
        setSavedSuccess(true);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {savedSuccess && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Đã lưu hồ sơ cá nhân và làm mới bộ nhớ đệm (ISR) trang chủ!</span>
        </div>
      )}

      <Card className="p-6 space-y-6">
        <ImageUploader
          label="Ảnh đại diện (Avatar)"
          folder="avatars"
          value={avatarUrl}
          onChange={setAvatarUrl}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Họ và tên *</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn A"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">
              Chức danh / Headline
            </label>
            <Input
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="Full-Stack Developer • Next.js & TypeScript"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium">
            Tiểu sử chi tiết (Hỗ trợ Markdown)
          </label>
          <textarea
            rows={5}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Giới thiệu ngắn gọn về định hướng kỹ thuật, thế mạnh và kinh nghiệm của bạn..."
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
      </Card>

      <Card className="p-6">
        <EducationRepeater items={education} onChange={setEducation} />
      </Card>

      <Card className="p-6">
        <SocialLinksRepeater items={socialLinks} onChange={setSocialLinks} />
      </Card>

      <div className="flex justify-end">
        <Button type="submit" size="lg" disabled={isPending}>
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Lưu thay đổi Hồ sơ
        </Button>
      </div>
    </form>
  );
}
