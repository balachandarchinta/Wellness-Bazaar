import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type { CustomisationDiffSummary } from '../../types/customisation';
import type { ProgrammeRecommendation } from '../../types/recommendation';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

interface OriginalVsCustomisedDiffProps {
  readonly recommendation: ProgrammeRecommendation;
  readonly diff: CustomisationDiffSummary;
}

export function OriginalVsCustomisedDiff({
  recommendation,
  diff,
}: OriginalVsCustomisedDiffProps) {
  const deltaPrefix = diff.costDeltaInr > 0 ? '+' : '';
  const deltaLabel =
    diff.costDeltaInr === 0
      ? 'No cost change'
      : `${deltaPrefix}${formatInrAmount(diff.costDeltaInr)}${diff.costDeltaPercent !== null ? ` (${deltaPrefix}${String(diff.costDeltaPercent)}%)` : ''}`;

  return (
    <Card as="section" className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="text-base font-bold text-slate-950">
            Original Recommended Programme vs. Customised Package
          </h2>
          <p className="text-xs text-slate-600">
            Original Phase 8 recommendation ({recommendation.classificationLabel}
            {recommendation.overallScore !== null
              ? ` · ${String(recommendation.overallScore)}/100`
              : ''}
            , Rank #{recommendation.rank}) is preserved unchanged for reference.
          </p>
        </div>

        <StatusBadge
          label={
            diff.hasChanges
              ? `${String(diff.changes.length)} modification${diff.changes.length === 1 ? '' : 's'}`
              : 'Matches Original Template'
          }
          tone={diff.hasChanges ? 'amber' : 'emerald'}
        />
      </div>

      {/* Cost impact comparison */}
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Original Template Est.
          </dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">
            {formatInrAmount(diff.originalEstimatedTotalInr)}
          </dd>
          {diff.originalUnpricedCount > 0 && (
            <p className="text-[11px] text-amber-900">
              + {diff.originalUnpricedCount} unpriced service(s)
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Customised Package Est.
          </dt>
          <dd className="mt-1 text-lg font-bold text-emerald-950">
            {formatInrAmount(diff.customisedEstimatedTotalInr)}
          </dd>
          {diff.customisedUnpricedCount > 0 && (
            <p className="text-[11px] text-amber-900">
              + {diff.customisedUnpricedCount} unpriced service(s)
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Estimated Cost Impact
          </dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">{deltaLabel}</dd>
          <p className="text-[11px] text-slate-600">Illustrative estimate delta</p>
        </div>
      </dl>

      {/* Detailed change list */}
      {diff.hasChanges ? (
        <ul className="space-y-2">
          {diff.changes.map((change) => (
            <li
              key={change.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs"
            >
              <span className="font-semibold text-slate-900">{change.label}</span>
              <span className="text-slate-600">
                <span className="line-through">{change.originalValue}</span> →{' '}
                <strong className="font-semibold text-emerald-950">
                  {change.customisedValue}
                </strong>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-xs leading-relaxed text-slate-600">
          No modifications made yet. Add or remove optional services, or adjust headcount,
          duration, coverage, or quantities above to see real-time cost and composition
          changes.
        </p>
      )}
    </Card>
  );
}
