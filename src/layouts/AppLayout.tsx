import { useEffect, useRef, useState, type ReactNode } from 'react';
import { BrandMark } from '../components/BrandMark';
import { CloseIcon, MenuIcon } from '../components/Icons';
import { SkipLink } from '../components/SkipLink';
import { BRAND_INFO } from '../data/navigation';
import { isSafeNavigationHref } from '../domain/inputValidation';
import type { NavItem } from '../types/common';

export type AppView =
  | 'welcome'
  | 'curator'
  | 'assessment'
  | 'analysis'
  | 'scenarios'
  | 'catalogue'
  | 'templates'
  | 'recommendations'
  | 'comparison'
  | 'customisation'
  | 'segmentation'
  | 'quotation';

interface AppLayoutProps {
  readonly appName: string;
  readonly activeView: AppView;
  readonly navItems: readonly NavItem[];
  readonly onStartCurating: () => void;
  readonly onNavigateWelcome: (sectionId?: string) => void;
  readonly children: ReactNode;
}

export function AppLayout({
  appName,
  activeView,
  navItems,
  onStartCurating,
  onNavigateWelcome,
  children,
}: AppLayoutProps) {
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

  const handleNavItemClick = (href: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'welcome') {
      const sectionId = href.startsWith('#') ? href.slice(1) : undefined;
      onNavigateWelcome(sectionId);
    }
  };

  const handleBrandClick = () => {
    setMobileMenuOpen(false);
    if (activeView !== 'welcome') {
      onNavigateWelcome('hero');
    }
  };

  const handleMobilePrimaryAction = () => {
    setMobileMenuOpen(false);
    if (activeView !== 'welcome') {
      onNavigateWelcome();
    } else {
      onStartCurating();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900 print:block print:min-h-0 print:bg-white">
      <div className="print:hidden">
        <SkipLink />
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur-xs print:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <a
            href="#hero"
            onClick={(event) => {
              if (activeView !== 'welcome') {
                event.preventDefault();
                handleBrandClick();
              }
            }}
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

          <nav aria-label="Primary" className="hidden items-center gap-2 md:flex">
            {safeNavItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(event) => {
                  if (activeView !== 'welcome') {
                    event.preventDefault();
                  }
                  handleNavItemClick(item.href);
                }}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-950"
              >
                {item.label}
              </a>
            ))}
            {activeView === 'welcome' ? (
              <button
                type="button"
                onClick={onStartCurating}
                className="ml-2 inline-flex items-center rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Start Curating
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onNavigateWelcome();
                }}
                className="ml-2 inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
              >
                Welcome Overview
              </button>
            )}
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
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 md:hidden"
          >
            {mobileMenuOpen ? (
              <>
                <CloseIcon className="h-4 w-4" />
                <span>Close</span>
              </>
            ) : (
              <>
                <MenuIcon className="h-4 w-4" />
                <span>Menu</span>
              </>
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            id="mobile-navigation"
            aria-label="Mobile primary"
            className="border-t border-slate-200 bg-white px-4 py-4 md:hidden"
          >
            <ul className="flex flex-col gap-1.5">
              {safeNavItems.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    onClick={(event) => {
                      if (activeView !== 'welcome') {
                        event.preventDefault();
                      }
                      handleNavItemClick(item.href);
                    }}
                    className="block rounded-lg px-3 py-2.5 text-sm font-medium text-slate-800 hover:bg-emerald-50 hover:text-emerald-950"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-2">
                <button
                  type="button"
                  onClick={handleMobilePrimaryAction}
                  className="w-full rounded-xl bg-emerald-800 px-4 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
                >
                  {activeView !== 'welcome' ? 'Welcome Overview' : 'Start Curating'}
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-hidden">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white print:hidden">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandMark className="h-8 w-8" />
            <div>
              <p className="font-semibold text-slate-900">{appName}</p>
              <p className="text-xs text-slate-600">{BRAND_INFO.tagline}</p>
            </div>
          </div>
          <p className="text-xs text-slate-600 sm:text-right">
            Designed for HR leaders &amp; corporate benefits teams &middot; Accessible via
            keyboard, mouse, touch and browser voice controls.
          </p>
        </div>
      </footer>
    </div>
  );
}
