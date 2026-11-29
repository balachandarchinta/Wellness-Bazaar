import type {
  ComparisonCellValue,
  ComparisonRow,
  ComparisonSourceKind,
  PackageComparisonModel,
} from '../../types/comparison';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { CheckIcon, CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

const SOURCE_LABELS: Readonly<Record<ComparisonSourceKind, string>> = {
  recommendation_fact: 'Recommendation Fact',
  catalogue_template_fact: 'Template / Catalogue Fact',
  comparison_observation: 'Comparison Observation',
};

function renderCellContent(
  cell: ComparisonCellValue | undefined,
  expandable: boolean | undefined,
) {
  if (!cell) {
    return <span className="text-xs text-slate-500">—</span>;
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={cn(
            'text-xs font-semibold',
            cell.isUnassessed
              ? 'text-amber-900'
              : cell.tone === 'emerald'
                ? 'text-emerald-950'
                : cell.tone === 'amber'
                  ? 'text-amber-950'
                  : 'text-slate-900',
          )}
        >
          {cell.summary}
        </span>
      </div>

      {cell.detailItems && cell.detailItems.length > 0 && (
        <>
          {expandable && cell.detailItems.length > 1 ? (
            <details className="text-xs text-slate-700">
              <summary className="cursor-pointer font-semibold text-emerald-800 hover:text-emerald-950">
                View details ({cell.detailItems.length})
              </summary>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                {cell.detailItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          ) : (
            <ul className="list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-slate-700">
              {cell.detailItems.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

interface ComparisonMatrixProps {
  readonly comparison: PackageComparisonModel;
  readonly differencesOnly: boolean;
  readonly preferredTemplateId: string | null;
  readonly onToggleDifferencesOnly: (value: boolean) => void;
  readonly onRemoveProgramme: (templateId: string) => void;
  readonly onSelectPreferred: (templateId: string | null) => void;
}

export function ComparisonMatrix({
  comparison,
  differencesOnly,
  preferredTemplateId,
  onToggleDifferencesOnly,
  onRemoveProgramme,
  onSelectPreferred,
}: ComparisonMatrixProps) {
  const visibleRows: readonly ComparisonRow[] = differencesOnly
    ? comparison.rows.filter((row) => row.hasMeaningfulDifference)
    : comparison.rows;

  const diffCount = comparison.rows.filter((row) => row.hasMeaningfulDifference).length;

  return (
    <section aria-labelledby="comparison-matrix-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2
            id="comparison-matrix-heading"
            className="text-sm font-bold tracking-wide text-slate-700 uppercase"
          >
            Side-by-Side Programme Comparison
          </h2>
          <p className="text-xs text-slate-600">
            {diffCount} of {comparison.rows.length} comparison dimensions differ across
            your selected programmes.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={differencesOnly}
          onClick={() => {
            onToggleDifferencesOnly(!differencesOnly);
          }}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
            differencesOnly
              ? 'border-emerald-700 bg-emerald-800 text-white shadow-2xs'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
          )}
        >
          <span>
            {differencesOnly ? 'Showing differences only' : 'Highlight differences only'}
          </span>
          <span
            className={cn(
              'rounded-full px-1.5 py-0.5 text-[11px]',
              differencesOnly
                ? 'bg-emerald-700 text-emerald-50'
                : 'bg-slate-100 text-slate-700',
            )}
          >
            {diffCount}
          </span>
        </button>
      </div>

      {visibleRows.length === 0 ? (
        <Card className="p-6 text-center text-sm text-slate-700">
          No differing dimensions found across the selected programmes. Toggle off
          &ldquo;Showing differences only&rdquo; to inspect all {comparison.rows.length}{' '}
          dimensions.
        </Card>
      ) : (
        <>
          {/* Desktop Side-by-Side Table (md+) */}
          <Card className="hidden overflow-hidden p-0 md:block">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 align-top">
                    <th
                      scope="col"
                      className="w-52 px-4 py-4 text-xs font-bold tracking-wide text-slate-700 uppercase"
                    >
                      Comparison Dimension
                    </th>
                    {comparison.columns.map((col) => {
                      const isPreferred = preferredTemplateId === col.templateId;
                      return (
                        <th
                          key={col.templateId}
                          scope="col"
                          className={cn(
                            'border-l border-slate-200 px-4 py-4 align-top',
                            isPreferred ? 'bg-emerald-50/70' : '',
                          )}
                        >
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-bold text-white">
                                  Rank #{col.rank}
                                </span>
                                <StatusBadge
                                  label={col.classificationLabel}
                                  tone={
                                    col.classification === 'strong_alignment' ||
                                    col.classification === 'good_alignment'
                                      ? 'emerald'
                                      : col.classification === 'partial_alignment'
                                        ? 'amber'
                                        : 'slate'
                                  }
                                  className="px-2 py-0.5 text-[10px]"
                                />
                              </div>

                              <button
                                type="button"
                                aria-label={`Remove ${col.templateName} from comparison table`}
                                onClick={() => {
                                  onRemoveProgramme(col.templateId);
                                }}
                                className="rounded-lg p-1 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900"
                              >
                                <CloseIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <div>
                              <p className="text-sm font-bold text-slate-950">
                                {col.templateName}
                              </p>
                              <p className="text-[11px] font-medium text-emerald-800">
                                {col.categoryName}
                              </p>
                            </div>

                            <button
                              type="button"
                              aria-pressed={isPreferred}
                              onClick={() => {
                                onSelectPreferred(isPreferred ? null : col.templateId);
                              }}
                              className={cn(
                                'inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors',
                                isPreferred
                                  ? 'border-emerald-700 bg-emerald-800 text-white'
                                  : 'border-emerald-700/30 bg-white text-emerald-950 hover:bg-emerald-50',
                              )}
                            >
                              {isPreferred && <CheckIcon className="h-3.5 w-3.5" />}
                              <span>
                                {isPreferred
                                  ? 'Selected for Phase 10'
                                  : 'Select for Phase 10'}
                              </span>
                            </button>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {visibleRows.map((row) => (
                    <tr
                      key={row.id}
                      className={cn(
                        'align-top',
                        row.hasMeaningfulDifference ? 'bg-emerald-50/15' : 'bg-white',
                      )}
                    >
                      <th
                        scope="row"
                        className="px-4 py-3.5 text-left align-top font-normal"
                      >
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-slate-950">{row.label}</p>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                              {SOURCE_LABELS[row.sourceKind]}
                            </span>
                            {row.hasMeaningfulDifference && (
                              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                                Differs
                              </span>
                            )}
                          </div>
                        </div>
                      </th>
                      {comparison.columns.map((col) => {
                        const isPreferred = preferredTemplateId === col.templateId;
                        return (
                          <td
                            key={col.templateId}
                            className={cn(
                              'border-l border-slate-200 px-4 py-3.5 align-top',
                              isPreferred ? 'bg-emerald-50/35' : '',
                            )}
                          >
                            {renderCellContent(
                              row.valuesByTemplateId[col.templateId],
                              row.expandable,
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Stacked Comparison View (< md) — Zero Horizontal Overflow */}
          <div className="space-y-4 md:hidden">
            {/* Compact programme selection strip on mobile */}
            <div className="space-y-2">
              {comparison.columns.map((col) => {
                const isPreferred = preferredTemplateId === col.templateId;
                return (
                  <Card
                    key={col.templateId}
                    className={cn(
                      'flex flex-col gap-2 p-4',
                      isPreferred ? 'border-emerald-600 bg-emerald-50/50' : '',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-emerald-800">
                          Rank #{col.rank} · {col.classificationLabel}
                        </p>
                        <p className="text-sm font-bold text-slate-950">
                          {col.templateName}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${col.templateName} from mobile comparison`}
                        onClick={() => {
                          onRemoveProgramme(col.templateId);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700"
                      >
                        Remove
                      </button>
                    </div>
                    <button
                      type="button"
                      aria-pressed={isPreferred}
                      onClick={() => {
                        onSelectPreferred(isPreferred ? null : col.templateId);
                      }}
                      className={cn(
                        'inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold',
                        isPreferred
                          ? 'border-emerald-700 bg-emerald-800 text-white'
                          : 'border-emerald-700/30 bg-white text-emerald-950',
                      )}
                    >
                      {isPreferred && <CheckIcon className="h-3.5 w-3.5" />}
                      <span>
                        {isPreferred ? 'Selected for Phase 10' : 'Select for Phase 10'}
                      </span>
                    </button>
                  </Card>
                );
              })}
            </div>

            {/* Stacked dimension cards */}
            {visibleRows.map((row) => (
              <Card key={row.id} as="article" className="space-y-3 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <h3 className="text-sm font-bold text-slate-950">{row.label}</h3>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                      {SOURCE_LABELS[row.sourceKind]}
                    </span>
                    {row.hasMeaningfulDifference && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900">
                        Differs
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {comparison.columns.map((col) => (
                    <div
                      key={col.templateId}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <p className="mb-1 text-xs font-bold text-slate-900">
                        #{col.rank} {col.templateName}
                      </p>
                      {renderCellContent(
                        row.valuesByTemplateId[col.templateId],
                        row.expandable,
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
