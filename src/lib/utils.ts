import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { EducationItem, Json, SocialLinkItem } from '@/types/database';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Chuyen tieu de tieng Viet co dau sang slug chuan URL khong dau
 */
export function slugifyVietnamese(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return 'Chưa xuất bản';
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(dateString));
  } catch {
    return dateString;
  }
}

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function parseEducationList(raw: Json | null | undefined): EducationItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is Record<string, Json> =>
      typeof item === 'object' && item !== null && !Array.isArray(item)
  ).map((item) => ({
    school: String(item.school ?? ''),
    degree: String(item.degree ?? ''),
    field: item.field ? String(item.field) : '',
    start_year: String(item.start_year ?? ''),
    end_year: item.end_year ? String(item.end_year) : '',
    description: item.description ? String(item.description) : '',
  }));
}

export function parseSocialLinks(raw: Json | null | undefined): SocialLinkItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (item): item is Record<string, Json> =>
      typeof item === 'object' && item !== null && !Array.isArray(item)
  ).map((item) => ({
    platform: String(item.platform ?? ''),
    label: item.label ? String(item.label) : '',
    url: String(item.url ?? ''),
  }));
}

export function normalizeJoined<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}
