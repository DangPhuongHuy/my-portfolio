'use client';

import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';

export function ZoomableImage({
  src,
  alt,
}: {
  src?: string;
  alt?: string;
}) {
  const [open, setOpen] = useState(false);

  if (!src) return null;

  return (
    <>
      <span className="group relative my-6 block overflow-hidden rounded-xl border border-border bg-muted/40">
        <img
          src={src}
          alt={alt || 'Hình minh họa'}
          loading="lazy"
          onClick={() => setOpen(true)}
          className="mx-auto max-h-[540px] cursor-zoom-in object-contain transition-transform duration-200 group-hover:scale-[1.01]"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Phóng to ảnh"
          className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-md bg-background/85 px-2.5 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm backdrop-blur transition-opacity group-hover:opacity-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
          Phóng to
        </button>
      </span>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute right-5 top-5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={src}
            alt={alt || 'Hình phóng to'}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
          />
        </div>
      )}
    </>
  );
}
