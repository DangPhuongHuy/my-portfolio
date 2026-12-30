-- =====================================================================
-- 02_rls_security_policies.sql
-- Phan quyen Row Level Security (RLS) theo UUID qua public.is_admin()
-- =====================================================================

-- 1. Ham kiem tra quyen Admin an toan (SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER SET search_path = '' STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

-- 2. Bat Row Level Security tren 3 bang noi dung
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- 3. Quyen doc cong khai (Public Read)
DROP POLICY IF EXISTS "Public read profile" ON public.profile;
CREATE POLICY "Public read profile" ON public.profile
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read projects" ON public.projects;
CREATE POLICY "Public read projects" ON public.projects
  FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published posts" ON public.posts;
CREATE POLICY "Public read published posts" ON public.posts
  FOR SELECT USING (is_published = true);

-- 4. Toan quyen cho duy nhat Admin (doc duoc ca bai nhap + CRUD)
DROP POLICY IF EXISTS "Admin manage profile" ON public.profile;
CREATE POLICY "Admin manage profile" ON public.profile
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin manage projects" ON public.projects;
CREATE POLICY "Admin manage projects" ON public.projects
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admin manage posts" ON public.posts;
CREATE POLICY "Admin manage posts" ON public.posts
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- 5. Bao mat Storage Bucket 'portfolio-media'
DROP POLICY IF EXISTS "Public view media" ON storage.objects;
CREATE POLICY "Public view media" ON storage.objects
  FOR SELECT USING (bucket_id = 'portfolio-media');

DROP POLICY IF EXISTS "Admin insert media" ON storage.objects;
CREATE POLICY "Admin insert media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin update media" ON storage.objects;
CREATE POLICY "Admin update media" ON storage.objects
  FOR UPDATE USING (bucket_id = 'portfolio-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'portfolio-media' AND public.is_admin());

DROP POLICY IF EXISTS "Admin delete media" ON storage.objects;
CREATE POLICY "Admin delete media" ON storage.objects
  FOR DELETE USING (bucket_id = 'portfolio-media' AND public.is_admin());
