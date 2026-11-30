import { useMemo } from 'react';
import { Card } from '../components/Card';
import { CatalogueContextBanner } from '../components/catalogue/CatalogueContextBanner';
import { ServiceDetailModal } from '../components/catalogue/ServiceDetailModal';
import { CustomisationServiceList } from '../components/customisation/CustomisationServiceList';
import { OriginalVsCustomisedDiff } from '../components/customisation/OriginalVsCustomisedDiff';
import { PricingSummaryPanel } from '../components/customisation/PricingSummaryPanel';
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, ResetIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { buildCatalogueContextSnapshot } from '../domain/catalogue/catalogueEngine';
import {
  MAX_ELIGIBLE_EMPLOYEES,
  MIN_ELIGIBLE_EMPLOYEES,
} from '../domain/pricing/pricingValidation';
import { formatDurationLabel } from '../domain/templates/templateEngine';
import { isValidDurationMonths } from '../domain/templates/templateValidation';
import type { UseCustomisationResult } from '../hooks/useCustomisation';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import { cn } from '../utils/classNames';

interface CustomisationPageProps {
  readonly appName: string;
  readonly assessmentData: AssessmentData;
  readonly profile: WellnessNeedsProfile;
  readonly customisation: UseCustomisationResult;
  readonly onBackToComparison: () => void;
  readonly onBackToRecommendations: () => void;
  readonly onBackToAnalysis: () => void;
  readonly onOpenSegmentation?: () => void;
  readonly onGenerateQuotation?: () => void;
}

const PHASE10_JOURNEY_STEPS = [
  { id: 'converse', label: 'Converse', status: 'done' },
  { id: 'assess', label: 'Assess', status: 'done' },
  { id: 'analyse', label: 'Analyse', status: 'done' },
  { id: 'scenarios', label: 'Scenarios', status: 'done' },
  { id: 'catalogue', label: 'Catalogue', status: 'done' },
  { id: 'templates', label: 'Templates', status: 'done' },
  { id: 'recommendations', label: 'Recommendations', status: 'done' },
  { id: 'compare', label: 'Comparison', status: 'done' },
  { id: 'customise', label: 'Customise & Price', status: 'current' },
  { id: 'quote', label: 'Quote', status: 'upcoming' },
] as const;

export function CustomisationPage({
  appName,
  assessmentData,
  profile,
  customisation,
  onBackToComparison,
  onBackToRecommendations,
  onBackToAnalysis,
  onOpenSegmentation,
  onGenerateQuotation,
}: CustomisationPageProps) {
  const contextSnapshot = useMemo(
    () => buildCatalogueContextSnapshot(assessmentData, profile),
    [assessmentData, profile],
  );

  const {
    preferredRecommendation,
    customisedState,
    customisedPricing,
    diff,
    validation,
  } = customisation;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onBackToComparison}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              <span>Back to Package Comparison</span>
            </button>
            <button
              type="button"
              onClick={onBackToRecommendations}
              className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-slate-700 transition-colors hover:text-slate-950"
            >
              <span>Back to Recommendations</span>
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
              Package Customisation &amp; Indicative Pricing
            </h1>
            <StatusBadge label="Step 09 · Customise & Estimate" tone="emerald" />
          </div>

          <p className="max-w-3xl text-sm text-slate-600">
            Configure your selected {appName} programme within template composition rules
            and review transparent, deterministic illustrative cost estimates.
          </p>
        </div>
      </div>

      {/* Journey Progression */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <nav aria-label="Package customisation progress">
          <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {PHASE10_JOURNEY_STEPS.map((step, index) => (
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
                {index < PHASE10_JOURNEY_STEPS.length - 1 && (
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
        note="Your confirmed Assessment and Needs Profile remain intact. Customising package composition or illustrative pricing assumptions here does not alter Phase 3, Phase 4, or Phase 8 recommendation scores."
      />

      {/* Recovery State when no valid preferred programme exists */}
      {!preferredRecommendation || !customisedState || !customisedPricing || !diff ? (
        <Card as="section" className="border-amber-200 bg-amber-50/40 p-8 text-center">
          <div className="mx-auto max-w-lg space-y-3">
            <h2 className="text-lg font-bold text-slate-950">
              Select a Preferred Programme in Package Comparison First
            </h2>
            <p className="text-sm leading-relaxed text-slate-700">
              No valid preferred programme is currently selected for customisation. Return
              to Phase 9 Package Comparison, compare your shortlisted programmes, and
              click &ldquo;Select for Phase 10&rdquo; on the programme you wish to
              customise.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={onBackToComparison}
                className="rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
              >
                Go to Package Comparison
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
          {/* Stale reset or action feedback banners */}
          {customisation.staleResetNotice && (
            <div
              role="status"
              className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <strong className="font-semibold">Notice: </strong>
              {customisation.staleResetNotice}
            </div>
          )}

          {customisation.actionFeedback && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs font-semibold text-emerald-950"
            >
              {customisation.actionFeedback}
            </div>
          )}

          {/* Selected Programme Header + Programme-Level Parameters */}
          <Card as="section" className="space-y-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge
                    label={`Base Template · Rank #${String(preferredRecommendation.rank)}`}
                    tone="emerald"
                    className="px-2.5 py-0.5 text-[11px]"
                  />
                  <StatusBadge
                    label={diff.hasChanges ? 'Customised' : 'Original Template'}
                    tone={diff.hasChanges ? 'amber' : 'slate'}
                    className="px-2.5 py-0.5 text-[11px]"
                  />
                </div>
                <h2 className="text-xl font-bold text-slate-950">
                  {preferredRecommendation.templateName}
                </h2>
                <p className="text-xs text-slate-600">
                  Original Phase 8 evaluation:{' '}
                  <strong>{preferredRecommendation.classificationLabel}</strong>
                  {preferredRecommendation.overallScore !== null
                    ? ` (${String(preferredRecommendation.overallScore)}/100)`
                    : ''}{' '}
                  · {preferredRecommendation.resolvedTemplate.coreComponents.length} core,{' '}
                  {preferredRecommendation.resolvedTemplate.optionalComponents.length}{' '}
                  template optional
                </p>
              </div>

              {diff.hasChanges && (
                <button
                  type="button"
                  onClick={customisation.resetCustomisation}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                >
                  <ResetIcon className="h-3.5 w-3.5" />
                  <span>Reset to Original Template</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="custom-eligible-employees"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Eligible employee count
                </label>
                <input
                  id="custom-eligible-employees"
                  type="number"
                  min={MIN_ELIGIBLE_EMPLOYEES}
                  max={MAX_ELIGIBLE_EMPLOYEES}
                  step={1}
                  value={customisedState.eligibleEmployeeCount}
                  aria-invalid={Boolean(validation.fieldErrors.eligibleEmployeeCount)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value);
                    customisation.setEligibleEmployeeCount(
                      Number.isNaN(parsed) ? 0 : Math.round(parsed),
                    );
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 focus:outline-hidden"
                />
                {validation.fieldErrors.eligibleEmployeeCount && (
                  <p role="alert" className="mt-1 text-xs font-semibold text-red-700">
                    {validation.fieldErrors.eligibleEmployeeCount}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="custom-programme-duration"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Programme duration (template-supported)
                </label>
                <select
                  id="custom-programme-duration"
                  value={String(customisedState.durationMonths)}
                  onChange={(event) => {
                    const parsed = Number(event.target.value);
                    if (isValidDurationMonths(parsed)) {
                      customisation.setDurationMonths(parsed);
                    }
                  }}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 focus:outline-hidden"
                >
                  {preferredRecommendation.resolvedTemplate.template.supportedDurations.map(
                    (months) => (
                      <option key={months} value={String(months)}>
                        {formatDurationLabel(months)}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>
          </Card>

          {/* Two-Column Main Workspace (Stacks cleanly to 1 column on Mobile) */}
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <CustomisationServiceList
                services={customisedState.services}
                lineItems={customisedPricing.lineItems}
                fieldErrors={validation.fieldErrors}
                removedTemplateOptionals={customisation.removedTemplateOptionals}
                availableCatalogueAddons={customisation.availableCatalogueAddons}
                onUpdateService={customisation.updateServiceConfig}
                onRemoveOptional={customisation.removeOptionalService}
                onAddCatalogueService={customisation.addCatalogueService}
                onInspectService={customisation.inspectCatalogueService}
              />

              <OriginalVsCustomisedDiff
                recommendation={preferredRecommendation}
                diff={diff}
              />
            </div>

            <div className="lg:sticky lg:top-20 lg:col-span-5">
              <PricingSummaryPanel
                pricing={customisedPricing}
                isValid={validation.isValid}
              />
            </div>
          </div>

          {/* Phase 11 Handoff Card */}
          <Card as="section" className="border-emerald-200 bg-emerald-50/40 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold text-slate-950">
                Next Stage: Workforce Segmentation &amp; Tiered Offerings
              </h2>
              <StatusBadge label="Step 10 · Ready" tone="emerald" />
            </div>
            <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-2xl text-sm leading-relaxed text-slate-700">
                Allocate your workforce into custom cohorts (such as office, field,
                management, or voluntary groups), tailor benefit tiers (Essential,
                Enhanced, Comprehensive, or custom), and inspect consolidated corporate
                estimates without modifying this Phase 10 baseline.
              </p>
              <div className="flex shrink-0 flex-wrap gap-2.5">
                {onOpenSegmentation && (
                  <button
                    type="button"
                    onClick={onOpenSegmentation}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
                  >
                    <span>Configure Workforce Segments &amp; Tiers</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                )}
                {onGenerateQuotation && (
                  <button
                    type="button"
                    onClick={onGenerateQuotation}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-800 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-950 shadow-2xs transition-colors hover:bg-emerald-50"
                  >
                    <span>Generate Indicative Quotation</span>
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </Card>
        </>
      )}

      {/* Reused Phase 6 Catalogue Service Detail Modal */}
      <ServiceDetailModal
        service={customisation.inspectedCatalogueService}
        onClose={customisation.closeInspectedCatalogueService}
        closeLabel="Back to Customisation"
      />
    </div>
  );
}
