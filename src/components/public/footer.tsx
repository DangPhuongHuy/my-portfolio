import Link from 'next/link';
import { ExternalLink } from 'lucide-react';
import type { SocialLinkItem } from '@/types/database';

export function Footer({
  ownerName,
  socialLinks = [],
}: {
  ownerName?: string;
  socialLinks?: SocialLinkItem[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row">
        <div>
          © {year} <span className="font-medium text-foreground">{ownerName || 'Portfolio'}</span>. Xây dựng với Next.js & Supabase.
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {socialLinks.map((link, idx) => (
            <a
              key={`${link.platform}-${idx}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
            >
              <span>{link.platform}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
          <Link href="/sitemap.xml" className="hover:text-foreground">
            Sitemap
          </Link>
        </div>
      </div>
    </footer>
  );
}
