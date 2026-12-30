import type { MetadataRoute } from 'next';
import {
  createPublicSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/public';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: new Date(), priority: 1.0 },
    { url: `${siteUrl}/projects`, lastModified: new Date(), priority: 0.9 },
    { url: `${siteUrl}/updates`, lastModified: new Date(), priority: 0.8 },
  ];

  if (!isSupabaseConfigured()) {
    return staticRoutes;
  }

  const supabase = createPublicSupabaseClient();
  const [{ data: projects }, { data: posts }] = await Promise.all([
    supabase.from('projects').select('slug, updated_at'),
    supabase
      .from('posts')
      .select('slug, updated_at, published_at')
      .eq('is_published', true),
  ]);

  const projectRoutes: MetadataRoute.Sitemap = (projects ?? []).map((p) => ({
    url: `${siteUrl}/projects/${p.slug}`,
    lastModified: new Date(p.updated_at),
    priority: 0.8,
  }));

  const postRoutes: MetadataRoute.Sitemap = (posts ?? []).map((post) => ({
    url: `${siteUrl}/updates/${post.slug}`,
    lastModified: new Date(post.updated_at || post.published_at || new Date()),
    priority: 0.7,
  }));

  return [...staticRoutes, ...projectRoutes, ...postRoutes];
}
