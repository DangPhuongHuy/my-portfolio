'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Terminal, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About Me' },
  { href: '/experience', label: 'Experience' },
  { href: '/projects', label: 'Projects' },
  { href: '/updates', label: 'Devlog' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({ ownerName }: { ownerName?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-6 px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-3 font-pixel text-2xl tracking-wider text-primary transition-transform hover:-translate-y-0.5"
        >
          <span className="retro-btn flex h-9 w-9 items-center justify-center bg-primary text-primary-foreground">
            <Terminal className="h-4 w-4" />
          </span>
          <span className="whitespace-nowrap">&gt; {ownerName || 'Portfolio'}</span>
        </Link>

        <nav className="hidden items-center gap-3.5 lg:gap-4 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'retro-btn whitespace-nowrap px-3.5 py-2 text-xs font-bold uppercase tracking-wider',
                  isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-foreground hover:bg-muted'
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="ml-3 border-l-2 border-border pl-4">
            <ThemeToggle />
          </div>
        </nav>

        <div className="flex items-center gap-3 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Mở menu điều hướng"
            className="retro-btn inline-flex h-9 w-9 items-center justify-center bg-card text-foreground"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t-2 border-border bg-background px-6 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'retro-btn px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-card text-foreground hover:bg-muted'
                  )}
                >
                  &gt; {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
