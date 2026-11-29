import { useEffect, useRef } from 'react';
import { CloseIcon } from './Icons';
import { StatusBadge } from './StatusBadge';

interface CuratorNoticeDialogProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Lightweight, honest Phase 1 informational dialog displayed when a user
 * selects "Start Curating" before the conversational workflow is built.
 */
export function CuratorNoticeDialog({ isOpen, onClose }: CuratorNoticeDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first || !last) {
        return;
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="curator-notice-title"
        aria-describedby="curator-notice-description"
        className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <StatusBadge label="Coming in Next Phase" tone="emerald" />
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close curator preview notice"
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <h2
          id="curator-notice-title"
          className="mt-4 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl"
        >
          Programme curation launches in the next phase
        </h2>

        <p
          id="curator-notice-description"
          className="mt-3 text-sm leading-relaxed text-slate-700 sm:text-base"
        >
          You are exploring the Phase 1 Welcome Experience for Wellness Bazaar. The
          interactive curator workflow—including guided conversation, workforce
          assessment, benefits review, package comparison and indicative proposals—will be
          introduced in upcoming development phases.
        </p>

        <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
            What will be introduced next
          </p>
          <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
            <li>• Guided conversational and keyboard-accessible requirement capture</li>
            <li>• Structured workforce needs and budget alignment</li>
            <li>• Curated programme comparison and proposal generation</li>
          </ul>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <a
            href="#how-it-works"
            onClick={onClose}
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            Explore How It Works
          </a>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            Got It
          </button>
        </div>
      </div>
    </div>
  );
}
