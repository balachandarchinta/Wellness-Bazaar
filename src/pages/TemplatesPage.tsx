import { useMemo } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { TemplateDetailModal } from '../components/templates/TemplateDetailModal';
import { TemplateFilterBar } from '../components/templates/TemplateFilterBar';
import { TemplateGrid } from '../components/templates/TemplateGrid';
import { TemplateOverview } from '../components/templates/TemplateOverview';
import { TEMPLATE_DATA_DISCLAIMER } from '../data/programmeTemplates';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import type { UseTemplatesResult } from '../hooks/useTemplates';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

interface TemplatesPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly templates: UseTemplatesResult;
  readonly onBackToCatalogue: () => void;
  readonly onBackToScenarios: () => void;
  readonly onBackToAnalysis: () => void;
  readonly onExploreRecommendations?: () => void;
}

const PHASE7_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenario Exploration', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Programme Templates', status: 'current' },
  { id: 'compare', label: 'Compare', status: 'upcoming' },
  { id: 'customise', label: 'Customise', status: 'upcoming' },
  { id: 'quote', label: 'Quote', status: 'upcoming' },
] as const;

export function TemplatesPage({
  appName,
  assessmentData,
  profile,
  templates,
  onBackToCatalogue,
  onBackToScenarios,
  onBackToAnalysis,
  onExploreRecommendations,
}: TemplatesPageProps) {
  const contextSnapshot = useMemo(
    () => buildCatalogueContextSnapshot(assessmentData, profile),
    [assessmentData, profile],
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToCatalogue}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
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
              Wellness Programme Templates
            </h1>
            <StatusBadge label="Step 06 · Explore Templates" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Explore reusable corporate wellness programme templates assembled from{' '}
            {appName} catalogue services. Inspect core and optional components, rollout
            timelines, and delivery cadences without altering your confirmed assessment,
            scenarios, or catalogue filters.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Wellness programme templates progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE7_JOURNEY_STEPS.map((step, index) => (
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
                {index < PHASE7_JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Confirmed Corporate Wellness Context (Read-Only Reference) */}
      <CatalogueContextBanner
        context={contextSnapshot}
        note="Your confirmed assessment and needs profile are displayed here for reference only. Phase 7 does not score templates, rank suitability, automatically select programmes, or alter your assessment, scenarios, or catalogue state."
      />

      {/* Template Overview & Category Filter Strip */}
      <TemplateOverview
        summary={templates.summary}
        activeCategoryId={templates.filters.categoryId}
        onSelectCategory={templates.setCategoryFilter}
      />

      {/* Search & Filter Controls */}
      <TemplateFilterBar
        filters={templates.filters}
        totalActiveCount={templates.summary.totalActiveTemplates}
        filteredCount={templates.summary.filteredTemplatesCount}
        activeFilterCount={templates.activeFilterCount}
        onSearchChange={templates.setSearchQuery}
        onCategoryChange={templates.setCategoryFilter}
        onDurationChange={templates.setDurationFilter}
        onDeliveryModeChange={templates.setDeliveryModeFilter}
        onResetFilters={templates.resetFilters}
      />

      {/* Template Cards Grid */}
      <TemplateGrid
        templates={templates.resolvedTemplates}
        onSelectTemplate={templates.selectTemplate}
        onResetFilters={templates.resetFilters}
      />

      {/* Illustrative Disclaimer */}
      <Card as="section" className="border-amber-200 bg-amber-50/50 p-5">
        <p className="text-xs leading-relaxed text-amber-950">
          <strong className="font-semibold">Illustrative Templates Notice: </strong>
          {TEMPLATE_DATA_DISCLAIMER}
        </p>
      </Card>

      {/* Next Stage: Phase 8 Explainable Recommendations */}
      <Card as="section" className="border-emerald-200 bg-emerald-50/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Next Stage: Explainable Programme Recommendations
          </h2>
          <StatusBadge label="Step 07 · Ready" tone="emerald" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Generate a deterministic, ranked shortlist of suitable wellness programme
          templates grounded in your confirmed Assessment and Wellness Needs Profile—with
          transparent dimension scores, matched objectives, and explicit limitations.
        </p>
        {onExploreRecommendations && (
          <div className="mt-4">
            <button
              type="button"
              onClick={onExploreRecommendations}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              <span>View Recommendations</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </Card>

      {/* Accessible Template Detail Modal */}
      <TemplateDetailModal
        resolvedTemplate={templates.selectedTemplate}
        isSuspended={templates.inspectedCatalogueService !== null}
        onClose={templates.closeTemplateDetail}
        onInspectCatalogueService={templates.inspectCatalogueService}
      />

      {/* Nested Catalogue Service Detail Modal (Reuses Phase 6 UI with zero duplication) */}
      <ServiceDetailModal
        service={templates.inspectedCatalogueService}
        onClose={templates.closeInspectedCatalogueService}
        closeLabel="Back to Template"
      />
    </div>
  );
}
