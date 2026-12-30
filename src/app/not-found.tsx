import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
        404
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Không tìm thấy trang
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Đường dẫn không tồn tại hoặc bài viết đang ở trạng thái bản nháp chưa công khai.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        Quay về Trang chủ
      </Link>
    </main>
  );
}
