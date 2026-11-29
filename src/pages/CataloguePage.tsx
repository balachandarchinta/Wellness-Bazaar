import { useMemo } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { CatalogueFilterBar } from '../components/catalogue/CatalogueFilterBar';
import { CatalogueOverview } from '../components/catalogue/CatalogueOverview';
import { CatalogueServiceGrid } from '../components/catalogue/CatalogueServiceGrid';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { CATALOGUE_DATA_DISCLAIMER } from '../data/catalogue';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import type { UseCatalogueResult } from '../hooks/useCatalogue';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

interface CataloguePageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly catalogue: UseCatalogueResult;
  readonly onBackToScenarios: () => void;
  readonly onBackToAnalysis: () => void;
  readonly onExploreTemplates?: () => void;
}

const PHASE6_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenario Exploration', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'current' },
  { id: 'curate', label: 'Curate', status: 'upcoming' },
  { id: 'compare', label: 'Compare', status: 'upcoming' },
  { id: 'customise', label: 'Customise', status: 'upcoming' },
  { id: 'quote', label: 'Quote', status: 'upcoming' },
] as const;

export function CataloguePage({
  appName,
  assessmentData,
  profile,
  catalogue,
  onBackToScenarios,
  onBackToAnalysis,
  onExploreTemplates,
}: CataloguePageProps) {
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
              onClick={onBackToScenarios}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Scenario Exploration</span>
            </button>
            <button
              type="button"
              onClick={onBackToAnalysis}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Wellness Needs Analysis</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Wellness Catalogue
            </h1>
            <StatusBadge label="Step 05 · Browse Catalogue" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Explore structured corporate wellness services available across {appName}.
            Search and filter by wellness domain, delivery mode, service type, and family
            scope without modifying your confirmed assessment or scenarios.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Wellness catalogue progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE6_JOURNEY_STEPS.map((step, index) => (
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
                {index < PHASE6_JOURNEY_STEPS.length - 1 && (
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
      <CatalogueContextBanner context={contextSnapshot} />

      {/* Catalogue Overview & Category Filter Strip */}
      <CatalogueOverview
        summary={catalogue.summary}
        activeCategoryId={catalogue.filters.categoryId}
        onSelectCategory={catalogue.setCategoryFilter}
      />

      {/* Search & Attribute Filter Controls */}
      <CatalogueFilterBar
        filters={catalogue.filters}
        totalActiveCount={catalogue.summary.totalActiveServices}
        filteredCount={catalogue.summary.filteredServicesCount}
        activeFilterCount={catalogue.activeFilterCount}
        onSearchChange={catalogue.setSearchQuery}
        onCategoryChange={catalogue.setCategoryFilter}
        onDeliveryModeChange={catalogue.setDeliveryModeFilter}
        onServiceTypeChange={catalogue.setServiceTypeFilter}
        onFamilyChange={catalogue.setFamilyFilter}
        onLocationChange={catalogue.setLocationFilter}
        onResetFilters={catalogue.resetFilters}
      />

      {/* Service Grid / Empty State */}
      <CatalogueServiceGrid
        services={catalogue.filteredServices}
        onSelectService={catalogue.selectService}
        onResetFilters={catalogue.resetFilters}
      />

      {/* Illustrative Disclaimer */}
      <Card as="section" className="border-amber-200 bg-amber-50/50 p-5">
        <p className="text-xs leading-relaxed text-amber-950">
          <strong className="font-semibold">Illustrative Catalogue Notice: </strong>
          {CATALOGUE_DATA_DISCLAIMER}
        </p>
      </Card>

      {/* Next Stage: Phase 7 Wellness Programme Templates */}
      <Card as="section" className="border-emerald-200 bg-emerald-50/40 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Next Stage: Wellness Programme Templates
          </h2>
          <StatusBadge label="Step 06 · Ready" tone="emerald" />
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Explore reusable corporate wellness programme templates structured from these
          catalogue services—complete with core and optional components, rollout
          timelines, and delivery cadences. Your catalogue search and filters remain
          preserved in this session.
        </p>
        {onExploreTemplates && (
          <div className="mt-4">
            <button
              type="button"
              onClick={onExploreTemplates}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              <span>Explore Programme Templates</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </Card>

      {/* Accessible Service Detail Modal */}
      <ServiceDetailModal
        service={catalogue.selectedService}
        onClose={catalogue.closeServiceDetail}
      />
    </div>
  );
}
