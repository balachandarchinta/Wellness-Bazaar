import { useMemo } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { ComparisonHighlights } from '../components/comparison/ComparisonHighlights';
import { ComparisonMatrix } from '../components/comparison/ComparisonMatrix';
import { ComparisonSelectorBar } from '../components/comparison/ComparisonSelectorBar';
import { ComparisonServiceMatrix } from '../components/comparison/ComparisonServiceMatrix';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import {
  MAX_COMPARISON_PROGRAMMES,
  MIN_COMPARISON_PROGRAMMES,
} from '../domain/comparison/comparisonValidation';
import type { UseComparisonResult } from '../hooks/useComparison';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import type { RecommendationRunResult } from '../types/recommendation';
import { cn } from '../utils/classNames';

interface ComparisonPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly recommendationRun: RecommendationRunResult;
  readonly comparison: UseComparisonResult;
  readonly onBackToRecommendations: () => void;
  readonly onBackToTemplates: () => void;
  readonly onBackToAnalysis: () => void;
  readonly onOpenCustomisation?: () => void;
}

const PHASE9_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenario Exploration', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Templates', status: 'done' },
  { id: 'recommendations', label: 'Recommendations', status: 'done' },
  { id: 'compare', label: 'Comparison', status: 'current' },
  { id: 'customise', label: 'Customise', status: 'upcoming' },
] as const;

export function ComparisonPage({
  appName,
  assessmentData,
  profile,
  recommendationRun,
  comparison,
  onBackToRecommendations,
  onBackToTemplates,
  onBackToAnalysis,
  onOpenCustomisation,
}: ComparisonPageProps) {
  const contextSnapshot = useMemo(
    () => buildCatalogueContextSnapshot(assessmentData, profile),
    [assessmentData, profile],
  );

  const preferredColumn = useMemo(() => {
    if (!comparison.comparison || !comparison.preferredTemplateId) {
      return null;
    }
    return (
      comparison.comparison.columns.find(
        (col) => col.templateId === comparison.preferredTemplateId,
      ) ?? null
    );
  }, [comparison.comparison, comparison.preferredTemplateId]);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToRecommendations}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Recommendations</span>
            </button>
            <button
              type="button"
              onClick={onBackToTemplates}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Programme Templates</span>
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
              Package Comparison
            </h1>
            <StatusBadge label="Step 08 · Compare Trade-Offs" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Compare up to {MAX_COMPARISON_PROGRAMMES} recommended {appName} programme
            templates side by side across objectives, gaps, core and optional services,
            delivery compatibility, and open clarifications to choose a direction for
            Phase 10 customisation.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Package comparison progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE9_JOURNEY_STEPS.map((step, index) => (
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
                {index < PHASE9_JOURNEY_STEPS.length - 1 && (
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
        note="Side-by-side comparison reflects your confirmed Assessment, Wellness Needs Profile, and Phase 8 explainable recommendations. No pricing, ROI, or vendor commitments are implied."
      />

      {/* Programme Selector */}
      <ComparisonSelectorBar
        availableRecommendations={recommendationRun.recommendations}
        selectedIds={comparison.selectedTemplateIds}
        isLimitReached={comparison.isLimitReached}
        selectionFeedback={comparison.selectionFeedback}
        validationNotices={comparison.validation.notices}
        contextChangeNotice={comparison.contextChangeNotice}
        onToggleProgramme={comparison.toggleProgramme}
        onSelectTopRecommended={comparison.selectTopRecommended}
        onClearSelection={comparison.clearSelection}
      />

      {/* Empty / Insufficient State vs Active Comparison */}
      {!comparison.comparison ? (
        <Card as="section" className="border-slate-200 bg-white p-8 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="text-lg font-bold text-slate-950">
              {comparison.validation.status === 'empty'
                ? 'Select programmes to begin side-by-side comparison'
                : 'Select at least one more programme to compare'}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              Choose at least {MIN_COMPARISON_PROGRAMMES} recommended programmes (up to{' '}
              {MAX_COMPARISON_PROGRAMMES}) using the selector above, or load the top{' '}
              {MAX_COMPARISON_PROGRAMMES} ranked programmes in one click.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  comparison.selectTopRecommended(MAX_COMPARISON_PROGRAMMES);
                }}
                className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Compare Top {MAX_COMPARISON_PROGRAMMES} Programmes
              </button>
              <button
                type="button"
                onClick={onBackToRecommendations}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Return to Recommendations
              </button>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Overlaps, Key Differences & Unassessed Disclosures */}
          <ComparisonHighlights comparison={comparison.comparison} />

          {/* Main Side-by-Side Comparison Matrix */}
          <ComparisonMatrix
            comparison={comparison.comparison}
            differencesOnly={comparison.differencesOnly}
            preferredTemplateId={comparison.preferredTemplateId}
            onToggleDifferencesOnly={comparison.setDifferencesOnly}
            onRemoveProgramme={comparison.removeProgramme}
            onSelectPreferred={comparison.selectPreferredTemplate}
          />

          {/* Core vs. Optional Catalogue Service Coverage Matrix */}
          <ComparisonServiceMatrix
            comparison={comparison.comparison}
            onInspectCatalogueService={comparison.inspectCatalogueService}
          />

          {/* Comparison Disclaimer */}
          <Card as="section" className="border-amber-200 bg-amber-50/50 p-5">
            <p className="text-xs leading-relaxed text-amber-950">
              <strong className="font-semibold">Comparison Notice: </strong>
              {comparison.comparison.disclaimer}
            </p>
          </Card>
        </>
      )}

      {/* Phase 10 Handoff Card */}
      <Card
        as="section"
        className={cn(
          'p-6',
          preferredColumn
            ? 'border-emerald-200 bg-emerald-50/40'
            : 'border-slate-200 bg-slate-50',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Next Stage: Package Customisation &amp; Indicative Pricing
          </h2>
          <StatusBadge label="Step 09 · Ready" tone="emerald" />
        </div>

        {preferredColumn ? (
          <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-emerald-950">
                Selected for Phase 10 Customisation: Rank #{preferredColumn.rank} ·{' '}
                {preferredColumn.templateName} ({preferredColumn.classificationLabel})
              </p>
              <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
                Tailor optional services, add eligible Wellness Catalogue services,
                configure eligible headcount, participation, cadence, and duration, and
                review transparent, illustrative cost estimates starting from{' '}
                <strong>{preferredColumn.templateName}</strong>.
              </p>
            </div>
            {onOpenCustomisation && (
              <button
                type="button"
                onClick={onOpenCustomisation}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                <span>Customise Selected Programme</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
              Select a preferred programme from the comparison columns above to carry your
              chosen direction into Phase 10 (Package Customisation &amp; Pricing).
            </p>
            {onOpenCustomisation && (
              <button
                type="button"
                onClick={onOpenCustomisation}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 shadow-2xs transition-colors hover:bg-slate-100"
              >
                <span>Open Customisation Workspace</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </Card>

      {/* Reused Phase 6 Catalogue Service Detail Modal */}
      <ServiceDetailModal
        service={comparison.inspectedCatalogueService}
        onClose={comparison.closeInspectedCatalogueService}
        closeLabel="Back to Comparison"
      />
    </div>
  );
}
