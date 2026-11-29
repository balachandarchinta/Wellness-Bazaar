import { useMemo } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { ArrowLeftIcon, CheckIcon, ResetIcon } from '../components/Icons';
import { RecommendationCard } from '../components/recommendations/RecommendationCard';
import { RecommendationDetailModal } from '../components/recommendations/RecommendationDetailModal';
import { RecommendationFilterBar } from '../components/recommendations/RecommendationFilterBar';
import { RecommendationOverview } from '../components/recommendations/RecommendationOverview';
import { StatusBadge } from '../components/StatusBadge';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import type { UseRecommendationsResult } from '../hooks/useRecommendations';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

interface RecommendationsPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly recommendations: UseRecommendationsResult;
  readonly onBackToTemplates: () => void;
  readonly onBackToCatalogue: () => void;
  readonly onBackToScenarios: () => void;
  readonly onBackToAnalysis: () => void;
}

const PHASE8_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenario Exploration', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Templates', status: 'done' },
  { id: 'recommendations', label: 'Recommendations', status: 'current' },
  { id: 'compare', label: 'Comparison', status: 'upcoming' },
] as const;

export function RecommendationsPage({
  appName,
  assessmentData,
  profile,
  recommendations,
  onBackToTemplates,
  onBackToCatalogue,
  onBackToScenarios,
  onBackToAnalysis,
}: RecommendationsPageProps) {
  const contextSnapshot = useMemo(
    () => buildCatalogueContextSnapshot(assessmentData, profile),
    [assessmentData, profile],
  );

  const { result, filteredRecommendations } = recommendations;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToTemplates}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Programme Templates</span>
            </button>
            <button
              type="button"
              onClick={onBackToCatalogue}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Wellness Catalogue</span>
            </button>
            <button
              type="button"
              onClick={onBackToScenarios}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Scenario Exploration</span>
            </button>
            <button
              type="button"
              onClick={onBackToAnalysis}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Needs Analysis</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Programme Recommendations
            </h1>
            <StatusBadge label="Step 07 · Explainable Shortlist" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Deterministic, explainable corporate wellness recommendations generated for{' '}
            {appName} from your confirmed Assessment, confirmed Wellness Needs Profile,
            Phase 6 Catalogue, and Phase 7 Programme Templates.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Programme recommendations progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE8_JOURNEY_STEPS.map((step, index) => (
              <li
                key={step.id}
                aria-current={step.status === 'current' ? 'step' : undefined}
                className="flex items-center gap-2"
              >
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5',
                    step.status === 'current'
                      ? 'border-emerald-700 bg-emerald-800 text-white'
                      : step.status === 'done'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-600',
                  )}
                >
                  {step.status === 'done' ? (
                    <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                  ) : (
                    <span
                      className={cn(
                        'font-bold',
                        step.status === 'current' ? 'text-emerald-100' : 'text-slate-500',
                      )}
                    >
                      {String(index + 1)}
                    </span>
                  )}
                  <span>{step.label}</span>
                </span>
                {index < PHASE8_JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Confirmed Corporate Wellness Context */}
      <CatalogueContextBanner
        context={contextSnapshot}
        note="Recommendations below are derived directly from this confirmed assessment and Wellness Needs Profile. Synthetic Phase 5 scenarios are never treated as corporate facts. Editing your assessment or needs profile automatically invalidates and recomputes recommendations upon re-confirmation."
      />

      {result && (
        <>
          {/* Overview Metrics & Methodology */}
          <RecommendationOverview
            result={result}
            refreshCount={recommendations.refreshCount}
            onRefresh={recommendations.refreshRecommendations}
          />

          {/* Filters */}
          <RecommendationFilterBar
            filters={recommendations.filters}
            totalCount={result.recommendations.length}
            filteredCount={filteredRecommendations.length}
            activeFilterCount={recommendations.activeFilterCount}
            onSearchChange={recommendations.setSearchQuery}
            onCategoryChange={recommendations.setCategoryFilter}
            onDurationChange={recommendations.setDurationFilter}
            onClassificationChange={recommendations.setClassificationFilter}
            onDeliveryModeChange={recommendations.setDeliveryModeFilter}
            onResetFilters={recommendations.resetFilters}
          />

          {/* Ranked Recommendation Cards or Empty State */}
          {filteredRecommendations.length === 0 ? (
            <Card as="section" className="border-slate-200 bg-white p-8 text-center">
              <div className="mx-auto max-w-md space-y-3">
                <h3 className="text-lg font-bold text-slate-950">
                  No matching recommendations found
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  No ranked recommendations match your current search and filter
                  selections. Clear one or more filters to view all evaluated programme
                  templates.
                </p>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={recommendations.resetFilters}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
                  >
                    <ResetIcon className="h-4 w-4" />
                    <span>Reset all filters</span>
                  </button>
                </div>
              </div>
            </Card>
          ) : (
            <section
              aria-labelledby="ranked-recommendations-heading"
              className="space-y-4"
            >
              <h2
                id="ranked-recommendations-heading"
                className="text-sm font-bold tracking-wide text-slate-700 uppercase"
              >
                Ranked Programme Shortlist ({filteredRecommendations.length})
              </h2>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {filteredRecommendations.map((item) => (
                  <RecommendationCard
                    key={item.templateId}
                    recommendation={item}
                    onExplore={recommendations.selectRecommendation}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Recommendation Disclaimer */}
          <Card as="section" className="border-amber-200 bg-amber-50/50 p-5">
            <p className="text-xs leading-relaxed text-amber-950">
              <strong className="font-semibold">Recommendation Notice: </strong>
              {result.disclaimer}
            </p>
          </Card>
        </>
      )}

      {/* Phase 9 Placeholder */}
      <Card as="section" className="border-slate-200 bg-slate-50 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Next Stage: Side-by-Side Package Comparison
          </h2>
          <StatusBadge label="Coming in Phase 9" tone="slate" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          In Phase 9, you will be able to compare shortlisted corporate wellness
          programmes side by side across components, cadences, coverage scope, and
          trade-offs. Package customisation, pricing models, and quotations belong to
          Phases 10–12.
        </p>
      </Card>

      {/* Accessible Recommendation Detail Modal */}
      <RecommendationDetailModal
        recommendation={recommendations.selectedRecommendation}
        isSuspended={recommendations.inspectedCatalogueService !== null}
        onClose={recommendations.closeRecommendationDetail}
        onInspectCatalogueService={recommendations.inspectCatalogueService}
      />

      {/* Nested Phase 6 Catalogue Service Detail Modal */}
      <ServiceDetailModal
        service={recommendations.inspectedCatalogueService}
        onClose={recommendations.closeInspectedCatalogueService}
        closeLabel="Back to Recommendation"
      />
    </div>
  );
}
