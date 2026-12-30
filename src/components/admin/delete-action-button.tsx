'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function DeleteActionButton({
  itemTitle,
  onDelete,
}: {
  itemTitle: string;
  onDelete: () => Promise<{ error?: string; success?: boolean }>;
}) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleConfirmDelete() {
    setError(null);
    startTransition(async () => {
      const res = await onDelete();
      if (res.error) {
        setError(res.error);
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setConfirmOpen(true)}
        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="h-3.5 w-3.5" />
        Xóa
      </Button>

      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertTriangle className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-foreground">
                  Xác nhận xóa vĩnh viễn
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Bạn có chắc chắn muốn xóa{' '}
                  <strong className="text-foreground">&ldquo;{itemTitle}&rdquo;</strong>?
                  Toàn bộ ảnh liên quan trên Storage cũng sẽ được tự động dọn sạch.
                </p>
              </div>
            </div>

            {error && (
              <p className="mt-3 rounded bg-destructive/10 p-2 text-xs text-destructive">
                {error}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => setConfirmOpen(false)}
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isPending}
                onClick={handleConfirmDelete}
              >
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Xác nhận xóa
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
