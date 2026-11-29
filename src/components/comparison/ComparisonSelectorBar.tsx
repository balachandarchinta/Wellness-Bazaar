import {
  MAX_COMPARISON_PROGRAMMES,
  MIN_COMPARISON_PROGRAMMES,
} from '../../domain/comparison/comparisonValidation';
import type { ProgrammeRecommendation } from '../../types/recommendation';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { CheckIcon, CloseIcon, ResetIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ComparisonSelectorBarProps {
  readonly availableRecommendations: readonly ProgrammeRecommendation[];
  readonly selectedIds: readonly string[];
  readonly isLimitReached: boolean;
  readonly selectionFeedback: string | null;
  readonly validationNotices: readonly string[];
  readonly contextChangeNotice: string | null;
  readonly onToggleProgramme: (templateId: string) => void;
  readonly onSelectTopRecommended: (count?: number) => void;
  readonly onClearSelection: () => void;
}

export function ComparisonSelectorBar({
  availableRecommendations,
  selectedIds,
  isLimitReached,
  selectionFeedback,
  validationNotices,
  contextChangeNotice,
  onToggleProgramme,
  onSelectTopRecommended,
  onClearSelection,
}: ComparisonSelectorBarProps) {
  return (
    <Card as="section" className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-slate-950">
              Select Programmes to Compare
            </h2>
            <StatusBadge
              label={`${String(selectedIds.length)} / ${String(MAX_COMPARISON_PROGRAMMES)} selected`}
              tone={selectedIds.length >= MIN_COMPARISON_PROGRAMMES ? 'emerald' : 'slate'}
              className="px-2.5 py-0.5 text-[11px]"
            />
          </div>
          <p className="text-xs text-slate-600">
            Choose between {MIN_COMPARISON_PROGRAMMES} and {MAX_COMPARISON_PROGRAMMES}{' '}
            recommended wellness programmes to compare side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onSelectTopRecommended(MAX_COMPARISON_PROGRAMMES);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/30 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-100"
          >
            <span>Compare Top {MAX_COMPARISON_PROGRAMMES}</span>
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={onClearSelection}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ResetIcon className="h-3.5 w-3.5" />
              <span>Clear selection</span>
            </button>
          )}
        </div>
      </div>

      {/* Stale / context change or validation notices */}
      {contextChangeNotice && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-950"
        >
          <strong className="font-semibold">Context updated: </strong>
          {contextChangeNotice}
        </div>
      )}

      {(Boolean(selectionFeedback) || validationNotices.length > 0) && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-800"
        >
          {selectionFeedback && <p>{selectionFeedback}</p>}
          {validationNotices.map((notice) => (
            <p key={notice}>{notice}</p>
          ))}
        </div>
      )}

      {/* Selectable programme pills */}
      <div
        role="group"
        aria-label="Toggle programmes in side-by-side comparison"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
      >
        {availableRecommendations.map((rec) => {
          const isSelected = selectedIds.includes(rec.templateId);
          const isDisabled = !isSelected && isLimitReached;

          return (
            <button
              key={rec.templateId}
              type="button"
              aria-pressed={isSelected}
              disabled={isDisabled}
              onClick={() => {
                onToggleProgramme(rec.templateId);
              }}
              className={cn(
                'flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition-colors',
                isSelected
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-950 shadow-2xs'
                  : isDisabled
                    ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-slate-50',
              )}
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-bold">
                  #{rec.rank} · {rec.templateName}
                </p>
                <p
                  className={cn(
                    'text-[11px]',
                    isDisabled ? 'text-slate-400' : 'text-slate-600',
                  )}
                >
                  {rec.classificationLabel}
                  {rec.overallScore !== null ? ` · ${String(rec.overallScore)}/100` : ''}
                </p>
              </div>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold',
                  isSelected
                    ? 'bg-emerald-800 text-white'
                    : isDisabled
                      ? 'bg-slate-200 text-slate-500'
                      : 'border border-slate-200 bg-slate-50 text-slate-700',
                )}
              >
                {isSelected ? (
                  <>
                    <CheckIcon className="h-3 w-3" />
                    <span>Selected</span>
                  </>
                ) : isDisabled ? (
                  <span>Limit ({MAX_COMPARISON_PROGRAMMES})</span>
                ) : (
                  <span>+ Add</span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected removable chips */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-semibold text-slate-700">Comparing:</span>
          {selectedIds.map((id) => {
            const rec = availableRecommendations.find((item) => item.templateId === id);
            if (!rec) {
              return null;
            }
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 py-1 pr-2 pl-3 text-xs font-semibold text-emerald-950"
              >
                <span>
                  #{rec.rank} {rec.templateName}
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${rec.templateName} from comparison`}
                  onClick={() => {
                    onToggleProgramme(id);
                  }}
                  className="rounded-full p-0.5 text-emerald-800 hover:bg-emerald-200 hover:text-emerald-950"
                >
                  <CloseIcon className="h-3.5 w-3.5" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </Card>
  );
}
