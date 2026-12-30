'use client';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-6 text-center">
      <h2 className="text-2xl font-bold tracking-tight">Đã có sự cố xảy ra</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Không thể tải dữ liệu lúc này. Vui lòng kiểm tra kết nối hoặc thử lại.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
      >
        Thử lại
      </button>
    </main>
  );
}
