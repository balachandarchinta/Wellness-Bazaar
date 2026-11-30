import { useMemo, useState } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ResetIcon } from '../components/Icons';
import { ConsolidatedCostPanel } from '../components/segmentation/ConsolidatedCostPanel';
import { CorporateWideServicesPanel } from '../components/segmentation/CorporateWideServicesPanel';
import { SegmentManagerPanel } from '../components/segmentation/SegmentManagerPanel';
import { TierComparisonPanel } from '../components/segmentation/TierComparisonPanel';
import { TierConfigPanel } from '../components/segmentation/TierConfigPanel';
import { WorkforceAllocationOverview } from '../components/segmentation/WorkforceAllocationOverview';
import { StatusBadge } from '../components/StatusBadge';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import type { UseSegmentationResult } from '../hooks/useSegmentation';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

type SegmentationWorkspaceTab = 'segments' | 'tiers' | 'corporate' | 'compare';

interface SegmentationPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly segmentation: UseSegmentationResult;
  readonly onBackToCustomisation: () => void;
  readonly onBackToComparison: () => void;
  readonly onBackToAnalysis: () => void;
  readonly onGenerateQuotation?: () => void;
}

const PHASE11_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenarios', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Templates', status: 'done' },
  { id: 'recommendations', label: 'Recommendations', status: 'done' },
  { id: 'compare', label: 'Comparison', status: 'done' },
  { id: 'customise', label: 'Customise', status: 'done' },
  { id: 'segment', label: 'Segments & Tiers', status: 'current' },
  { id: 'quote', label: 'Quote', status: 'upcoming' },
] as const;

const WORKSPACE_TABS: readonly {
  readonly id: SegmentationWorkspaceTab;
  readonly label: string;
}[] = [
  { id: 'segments', label: 'Workforce Segments' },
  { id: 'tiers', label: 'Benefit Tiers' },
  { id: 'corporate', label: 'Corporate-Wide Services' },
  { id: 'compare', label: 'Tier Comparison' },
];

export function SegmentationPage({
  appName,
  assessmentData,
  profile,
  segmentation,
  onBackToCustomisation,
  onBackToComparison,
  onBackToAnalysis,
  onGenerateQuotation,
}: SegmentationPageProps) {
  const [activeTab, setActiveTab] = useState<SegmentationWorkspaceTab>('segments');

  const contextSnapshot = useMemo(
    () => buildCatalogueContextSnapshot(assessmentData, profile),
    [assessmentData, profile],
  );

  const { preferredRecommendation, state, validation, consolidated, tierComparison } =
    segmentation;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToCustomisation}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Package Customisation</span>
            </button>
            <button
              type="button"
              onClick={onBackToComparison}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Comparison</span>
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
              Workforce Segmentation &amp; Tiered Offerings
            </h1>
            <StatusBadge label="Step 10 · Segment & Tier" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Design differentiated {appName} wellness tiers across distinct employee
            cohorts while preserving a unified corporate-wide foundation and clear,
            non-double-counted consolidated estimates.
          </p>
        </div>

        {segmentation.hasCustomChanges && (
          <button
            type="button"
            onClick={segmentation.resetSegmentation}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:self-end"
          >
            <ResetIcon className="h-3.5 w-3.5" />
            <span>Reset to Phase 10 Defaults</span>
          </button>
        )}
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Workforce segmentation progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE11_JOURNEY_STEPS.map((step, index) => (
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
                {index < PHASE11_JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-slate-400">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      </div>

      {/* Confirmed Context Banner */}
      <CatalogueContextBanner
        context={contextSnapshot}
        note="Phase 11 builds on your Phase 10 customised package without altering your Phase 3 corporate workforce baseline, Phase 8 recommendation scores, or Phase 10 baseline state."
      />

      {/* Recovery State if Phase 10 has no active customised package */}
      {!preferredRecommendation || !state || !consolidated || !tierComparison ? (
        <Card as="section" className="border-amber-200 bg-amber-50/40 p-8 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="text-lg font-bold text-slate-950">
              Complete Package Customisation Before Configuring Segments
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">
              No active Phase 10 customised programme is currently selected. Return to
              Phase 9 Comparison to select a preferred programme and review it in Phase 10
              Package Customisation first.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBackToCustomisation}
                className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Go to Package Customisation
              </button>
              <button
                type="button"
                onClick={onBackToComparison}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
              >
                Return to Package Comparison
              </button>
            </div>
          </div>
        </Card>
      ) : (
        <>
          {/* Stale reset or action feedback banners */}
          {segmentation.staleResetNotice && (
            <div
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <strong className="font-semibold">Context Synchronised: </strong>
              {segmentation.staleResetNotice}
            </div>
          )}

          {segmentation.actionFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-950"
            >
              {segmentation.actionFeedback}
            </div>
          )}

          {/* Workforce Allocation Overview */}
          <WorkforceAllocationOverview
            consolidated={consolidated}
            validation={validation}
          />

          {/* Main 2-Column Workspace (1-Column on Mobile) */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="min-w-0 space-y-4 lg:col-span-7">
              {/* Accessible Section Tabs */}
              <div
                role="tablist"
                aria-label="Segmentation workspace views"
                className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2"
              >
                {WORKSPACE_TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`seg-tab-${tab.id}`}
                      aria-selected={isActive}
                      aria-controls={`seg-panel-${tab.id}`}
                      onClick={() => {
                        setActiveTab(tab.id);
                      }}
                      className={cn(
                        'rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors',
                        isActive
                          ? 'bg-emerald-800 text-white shadow-2xs'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950',
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Active Tab Panel */}
              <div
                role="tabpanel"
                id={`seg-panel-${activeTab}`}
                aria-labelledby={`seg-tab-${activeTab}`}
              >
                {activeTab === 'segments' && (
                  <SegmentManagerPanel
                    state={state}
                    segmentSummaries={consolidated.segmentSummaries}
                    fieldErrors={validation.fieldErrors}
                    unallocatedEmployeeCount={validation.unallocatedEmployeeCount}
                    onAddSegment={segmentation.addSegment}
                    onUpdateSegment={segmentation.updateSegment}
                    onRemoveSegment={segmentation.removeSegment}
                    onApplyEntireWorkforcePreset={segmentation.applyEntireWorkforcePreset}
                    onAddSegmentService={segmentation.addSegmentService}
                    onUpdateSegmentService={segmentation.updateSegmentService}
                    onRemoveSegmentService={segmentation.removeSegmentService}
                    onToggleExclusion={segmentation.toggleSegmentExclusion}
                    onInspectService={segmentation.inspectCatalogueService}
                  />
                )}

                {activeTab === 'tiers' && (
                  <TierConfigPanel
                    state={state}
                    tierSummaries={consolidated.tierSummaries}
                    fieldErrors={validation.fieldErrors}
                    onAddTier={segmentation.addTier}
                    onUpdateTier={segmentation.updateTier}
                    onRemoveTier={segmentation.removeTier}
                    onAddTierService={segmentation.addTierService}
                    onUpdateTierService={segmentation.updateTierService}
                    onRemoveTierService={segmentation.removeTierService}
                    onInspectService={segmentation.inspectCatalogueService}
                  />
                )}

                {activeTab === 'corporate' && (
                  <CorporateWideServicesPanel
                    services={state.corporateWideServices}
                    lineItems={consolidated.corporateWideLineItems}
                    availableServices={segmentation.availableCorporateServices}
                    onAddCorporateService={segmentation.addCorporateWideService}
                    onUpdateCorporateService={segmentation.updateCorporateWideService}
                    onRemoveCorporateService={segmentation.removeCorporateWideService}
                    onInspectService={segmentation.inspectCatalogueService}
                  />
                )}

                {activeTab === 'compare' && (
                  <TierComparisonPanel
                    comparison={tierComparison}
                    onInspectService={segmentation.inspectCatalogueService}
                  />
                )}
              </div>
            </div>

            {/* Sticky Consolidated Cost Panel */}
            <div className="lg:sticky lg:top-20 lg:col-span-5">
              <ConsolidatedCostPanel
                consolidated={consolidated}
                isValid={validation.isValid}
              />
            </div>
          </div>

          {/* Phase 12 Quotation Handoff Card */}
          <Card as="section" className="border-emerald-200 bg-emerald-50/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-950">
                Next Stage: Indicative Quotation &amp; Proposal Summary
              </h2>
              <StatusBadge label="Step 11 · Ready" tone="emerald" />
            </div>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
                Transform this workforce-segmented and tiered offering into a clean,
                shareable 3-page corporate wellness quotation with package inclusions,
                consolidated investment summary, assumptions, and print-to-PDF export.
              </p>
              {onGenerateQuotation && (
                <button
                  type="button"
                  onClick={onGenerateQuotation}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
                >
                  <span>Generate Indicative Quotation</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              )}
            </div>
          </Card>
        </>
      )}

      {/* Reused Phase 6 Catalogue Service Detail Modal */}
      <ServiceDetailModal
        service={segmentation.inspectedCatalogueService}
        onClose={segmentation.closeInspectedCatalogueService}
        closeLabel="Back to Segmentation"
      />
    </div>
  );
}
