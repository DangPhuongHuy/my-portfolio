'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { signOutAction } from '@/lib/actions/auth';
import { cn } from '@/lib/utils';

const ADMIN_LINKS = [
  { href: '/admin', label: 'Tổng quan', icon: LayoutDashboard, exact: true },
  { href: '/admin/profile', label: 'Hồ sơ & Học vấn', icon: UserCircle },
  { href: '/admin/projects', label: 'Quản lý Dự án', icon: FolderKanban },
  { href: '/admin/posts', label: 'Bài viết Devlog', icon: FileText },
];

export function AdminSidebar({ adminEmail }: { adminEmail?: string }) {
  const pathname = usePathname();

  return (
    <aside className="flex w-full flex-col border-b border-border bg-card md:w-64 md:shrink-0 md:border-b-0 md:border-r md:min-h-screen">
      <div className="flex h-16 items-center justify-between border-b border-border px-5">
        <Link href="/admin" className="flex items-center gap-2 font-bold text-foreground">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <span>Admin CMS</span>
        </Link>
        <ThemeToggle />
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 md:flex-1 md:flex-col">
        {ADMIN_LINKS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4 space-y-3">
        {adminEmail && (
          <p className="truncate text-xs text-muted-foreground" title={adminEmail}>
            Admin: <span className="font-medium text-foreground">{adminEmail}</span>
          </p>
        )}

        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border bg-background px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
          >
            <span>Xem Web</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Thoát</span>
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
