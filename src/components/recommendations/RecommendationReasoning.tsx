import type { BudgetAssessmentSummary, DimensionScore } from '../../types/recommendation';
import { StatusBadge } from '../StatusBadge';

interface RecommendationReasoningProps {
  readonly scoringBreakdown: readonly DimensionScore[];
  readonly budgetAssessment: BudgetAssessmentSummary;
}

export function RecommendationReasoning({
  scoringBreakdown,
  budgetAssessment,
}: RecommendationReasoningProps) {
  return (
    <section aria-label="Explainable scoring breakdown" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
          Explainable Dimension Scoring
        </h3>
        <span className="text-xs text-slate-600">
          Weighted average computed over assessed dimensions only
        </span>
      </div>

      <ul className="space-y-2.5">
        {scoringBreakdown.map((dim) => (
          <li
            key={dim.id}
            className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-slate-950">{dim.label}</span>
                <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                  Weight {dim.weight}%
                </span>
              </div>

              {dim.status === 'assessed' && dim.score !== null ? (
                <StatusBadge
                  label={`${String(dim.score)} / 100`}
                  tone={dim.score >= 70 ? 'emerald' : dim.score >= 45 ? 'amber' : 'slate'}
                  className="px-2.5 py-0.5 text-xs"
                />
              ) : (
                <StatusBadge
                  label="Not assessed"
                  tone="slate"
                  className="px-2.5 py-0.5 text-xs"
                />
              )}
            </div>

            <p className="mt-1.5 text-xs font-semibold text-slate-800">{dim.summary}</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">
              {dim.explanation}
            </p>

            {dim.evidence.length > 0 && (
              <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-slate-600">
                {dim.evidence.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>

      {/* Explicit Budget Not Assessed Box */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-amber-950">Budget Assessment</span>
          <StatusBadge label="Not assessed" tone="amber" className="px-2.5 py-0.5" />
        </div>
        <p className="mt-1 text-xs font-semibold text-slate-900">
          Captured context: {budgetAssessment.capturedBudgetContext}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-amber-950">
          {budgetAssessment.explanation}
        </p>
      </div>
    </section>
  );
}
