import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrandMark } from '../components/BrandMark';
import { SkipLink } from '../components/SkipLink';
import { StatusBadge } from '../components/StatusBadge';
import { isSafeNavigationHref } from '../domain/inputValidation';
import type { NavItem } from '../types/common';

interface AppLayoutProps {
  readonly appName: string;
  readonly navItems: readonly NavItem[];
  readonly children: ReactNode;
}

export function AppLayout({ appName, navItems, children }: AppLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  const safeNavItems = navItems.filter((item) => isSafeNavigationHref(item.href));

  useEffect(() => {
    if (!mobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <SkipLink />

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <a
            href="#overview"
            className="inline-flex items-center gap-3 rounded-lg text-slate-900 no-underline"
          >
            <BrandMark />
            <span className="flex flex-col">
              <span className="text-base font-bold tracking-tight text-slate-950">
                {appName}
              </span>
              <span className="text-xs font-medium text-emerald-800">
                Corporate Wellness Curator
              </span>
            </span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {safeNavItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
              >
                {item.label}
              </a>
            ))}
            <StatusBadge label="Phase 0 Foundation" tone="emerald" className="ml-2" />
          </nav>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
            }}
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile primary"
            className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          >
            <ul className="flex flex-col gap-1">
              {safeNavItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={() => {
                      setMobileMenuOpen(false);
                    }}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-emerald-50 hover:text-emerald-900"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-hidden">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p className="font-medium text-slate-800">{appName}</p>
          <p>
            Phase 0 engineering foundation &middot; Keyboard, touch, and future
            voice-ready experience.
          </p>
        </div>
      </footer>
    </div>
  );
}
