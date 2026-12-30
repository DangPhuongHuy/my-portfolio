import { z } from 'zod';

/**
 * Chi chap nhan giao thuc http:// hoac https:// de chan tuyet doi XSS dang javascript:
 */
export const requiredSafeUrlSchema = z
  .string()
  .trim()
  .url('Định dạng URL không hợp lệ')
  .refine((u) => u.startsWith('https://') || u.startsWith('http://'), {
    message: 'URL chỉ chấp nhận giao thức http:// hoặc https://',
  });

export const optionalSafeUrlSchema = requiredSafeUrlSchema
  .optional()
  .or(z.literal(''))
  .transform((val) => (val && val.trim().length > 0 ? val.trim() : null));

export const educationItemSchema = z.object({
  school: z.string().trim().min(2, 'Tên trường tối thiểu 2 ký tự').max(150),
  degree: z.string().trim().min(1, 'Vui lòng nhập bằng cấp / hệ đào tạo').max(120),
  field: z.string().trim().max(120).optional().default(''),
  start_year: z.string().trim().min(1, 'Nhập năm bắt đầu').max(20),
  end_year: z.string().trim().max(20).optional().default(''),
  description: z.string().trim().max(500).optional().default(''),
});

export const socialLinkItemSchema = z.object({
  platform: z.string().trim().min(1, 'Nhập tên nền tảng (VD: GitHub)').max(50),
  label: z.string().trim().max(100).optional().default(''),
  url: requiredSafeUrlSchema,
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự').max(100),
  headline: z.string().trim().max(160).optional().default(''),
  avatar_url: optionalSafeUrlSchema,
  bio: z.string().max(10000).optional().default(''),
  education: z.array(educationItemSchema).default([]),
  social_links: z.array(socialLinkItemSchema).default([]),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Tên dự án tối thiểu 2 ký tự').max(120),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug tối thiểu 2 ký tự')
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (-)'),
  summary: z.string().trim().max(300, 'Tóm tắt tối đa 300 ký tự').optional().default(''),
  description: z.string().max(50000).optional().default(''),
  cover_image: optionalSafeUrlSchema,
  tech_stack: z.array(z.string().trim().min(1).max(40)).max(25).default([]),
  demo_url: optionalSafeUrlSchema,
  repo_url: optionalSafeUrlSchema,
  status: z.enum(['in_progress', 'completed', 'archived']).default('in_progress'),
  featured: z.boolean().default(false),
  sort_order: z.coerce.number().int().min(-999).max(9999).default(0),
});

export const postSchema = z.object({
  title: z.string().trim().min(2, 'Tiêu đề tối thiểu 2 ký tự').max(160),
  slug: z
    .string()
    .trim()
    .min(2, 'Slug tối thiểu 2 ký tự')
    .max(180)
    .regex(/^[a-z0-9-]+$/, 'Slug chỉ gồm chữ thường không dấu, số và dấu gạch ngang (-)'),
  project_id: z
    .string()
    .uuid('ID dự án không hợp lệ')
    .optional()
    .nullable()
    .or(z.literal(''))
    .transform((val) => (val && val.length > 0 ? val : null)),
  excerpt: z.string().trim().max(350, 'Tóm tắt tối đa 350 ký tự').optional().default(''),
  content: z.string().min(1, 'Nội dung bài viết không được để trống'),
  cover_image: optionalSafeUrlSchema,
  is_published: z.boolean().default(false),
});
