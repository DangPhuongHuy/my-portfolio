-- =====================================================================
-- 01_init_schema.sql
-- Khoi tao 4 bang du lieu, Indexes, Triggers va Storage Bucket (5MB)
-- =====================================================================

-- 1. Bang Profile (Ep cung chi ton tai DUY NHAT 1 dong co id = 1)
CREATE TABLE IF NOT EXISTS public.profile (
  id INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  full_name TEXT NOT NULL,
  headline TEXT,
  avatar_url TEXT,
  bio TEXT,
  education JSONB NOT NULL DEFAULT '[]'::jsonb,
  social_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Khoi tao san 1 dong Profile mau de trang chu va Admin san sang hoat dong
INSERT INTO public.profile (id, full_name, headline, bio, education, social_links)
VALUES (
  1,
  'Nguyễn Văn A',
  'Full-Stack Software Engineer',
  'Xin chào! Đây là ngôi nhà số nơi tôi lưu trữ các dự án phần mềm và nhật ký phát triển (Devlog) thực tế.',
  '[{"school":"Đại học Bách Khoa","degree":"Kỹ sư","field":"Khoa học Máy tính","start_year":"2021","end_year":"2025","description":"Tập trung vào Kỹ thuật Phần mềm và Hệ thống Phân tán."}]'::jsonb,
  '[{"platform":"GitHub","label":"github.com/username","url":"https://github.com"},{"platform":"LinkedIn","label":"linkedin.com/in/username","url":"https://linkedin.com"}]'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- 2. Bang Projects (Bo sung sort_order va updated_at)
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  description TEXT,
  cover_image TEXT,
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  demo_url TEXT,
  repo_url TEXT,
  status TEXT NOT NULL DEFAULT 'in_progress'
    CHECK (status IN ('in_progress', 'completed', 'archived')),
  featured BOOLEAN NOT NULL DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. Bang Posts / Devlogs (Bo sung updated_at)
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. Bang Admin noi bo (Luu UUID thay vi hardcode email vao SQL)
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.admin_users FROM anon, authenticated;

-- 5. Indexes toi uu toc do truy van
CREATE INDEX IF NOT EXISTS idx_projects_display
  ON public.projects (featured DESC, sort_order ASC, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_project_id
  ON public.posts (project_id);
CREATE INDEX IF NOT EXISTS idx_posts_published
  ON public.posts (is_published, published_at DESC, created_at DESC);

-- 6. Trigger tu cap nhat updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profile_updated_at ON public.profile;
CREATE TRIGGER trg_profile_updated_at BEFORE UPDATE ON public.profile
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS trg_posts_updated_at ON public.posts;
CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- 7. Trigger tu gan published_at lan dau khi xuat ban bai viet
CREATE OR REPLACE FUNCTION public.handle_post_published_at()
RETURNS TRIGGER LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.is_published = true AND NEW.published_at IS NULL THEN
    NEW.published_at = now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_posts_published_at ON public.posts;
CREATE TRIGGER trg_posts_published_at BEFORE INSERT OR UPDATE ON public.posts
  FOR EACH ROW EXECUTE FUNCTION public.handle_post_published_at();

-- 8. Storage Bucket 'portfolio-media' (gioi han 5MB & chi nhan file anh)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'portfolio-media',
  'portfolio-media',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
