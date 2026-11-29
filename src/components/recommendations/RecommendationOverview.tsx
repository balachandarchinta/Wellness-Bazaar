import { getTemplateCategoryName } from '../../domain/templates/templateEngine';
import type { RecommendationRunResult } from '../../types/recommendation';
import { Card } from '../Card';
import { ResetIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface RecommendationOverviewProps {
  readonly result: RecommendationRunResult;
  readonly refreshCount: number;
  readonly onRefresh: () => void;
}

export function RecommendationOverview({
  result,
  refreshCount,
  onRefresh,
}: RecommendationOverviewProps) {
  const topRec = result.recommendations[0] ?? null;
  const relevantCategories = Array.from(
    new Set(
      result.recommendations
        .filter((item) => item.status === 'recommended')
        .map((item) => getTemplateCategoryName(item.categoryId)),
    ),
  );

  return (
    <section aria-labelledby="recommendation-overview-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="recommendation-overview-heading"
          className="text-sm font-bold tracking-wide text-slate-700 uppercase"
        >
          Recommendation Overview
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          {refreshCount > 0 && (
            <span
              role="status"
              aria-live="polite"
              className="text-xs font-medium text-emerald-800"
            >
              Recommendations refreshed from confirmed context
            </span>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
          >
            <ResetIcon className="h-3.5 w-3.5" />
            <span>Refresh Recommendations</span>
          </button>
        </div>
      </div>

      {/* Dataset-driven summary metrics */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Templates Evaluated
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {result.evaluatedTemplateCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Active, validated Phase 7 templates
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Recommended Shortlist
          </dt>
          <dd className="mt-1 text-2xl font-bold text-emerald-900">
            {result.recommendedCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Strong or Good alignment templates
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Top-Ranked Programme
          </dt>
          <dd className="mt-1 text-sm font-bold leading-snug text-slate-950">
            {topRec ? topRec.templateName : 'None evaluated'}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            {topRec
              ? `${topRec.classificationLabel}${topRec.overallScore !== null ? ` · ${String(topRec.overallScore)}/100` : ''}`
              : 'Requires confirmed assessment'}
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Budget Feasibility
          </dt>
          <dd className="mt-1">
            <StatusBadge label="Not Assessed" tone="amber" className="px-2.5 py-0.5" />
          </dd>
          <p className="mt-1 text-xs text-slate-600">
            Commercial pricing belongs to Phase 10+
          </p>
        </Card>
      </dl>

      {/* Key Findings & Relevant Categories */}
      <Card className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950">Key Findings</h3>
          {relevantCategories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {relevantCategories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-950"
                >
                  {cat}
                </span>
              ))}
            </div>
          )}
        </div>

        <ul className="list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-700 sm:text-sm">
          {result.keyFindings.map((finding) => (
            <li key={finding}>{finding}</li>
          ))}
        </ul>

        <p className="border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-600">
          <strong className="font-semibold text-slate-800">Scoring methodology: </strong>
          {result.scoringMethodologyNote}
        </p>
      </Card>
    </section>
  );
}
