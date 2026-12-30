import type { Metadata } from 'next';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { requireAdmin } from '@/lib/auth/require-admin';

export const metadata: Metadata = {
  title: 'Quản trị Hệ thống (Admin CMS)',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireAdmin({ redirectOnFail: true });

  return (
    <div className="flex min-h-screen flex-col bg-muted/20 md:flex-row">
      <AdminSidebar adminEmail={user.email} />
      <div className="flex-1 p-6 md:p-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </div>
    </div>
  );
}
