import { useEffect, useRef } from 'react';
import { getCategoryName } from '../../domain/catalogue/catalogueEngine';
import { RECOMMENDATION_DISCLAIMER } from '../../domain/recommendations/recommendationScoring';
import {
  formatMonthWindow,
  getCadenceLabel,
  getTemplateCategoryName,
} from '../../domain/templates/templateEngine';
import type { ResolvedTemplateComponent } from '../../types/programmeTemplate';
import type { ProgrammeRecommendation } from '../../types/recommendation';
import { ArrowRightIcon, CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';
import { RecommendationReasoning } from './RecommendationReasoning';

interface ServiceRowProps {
  readonly item: ResolvedTemplateComponent;
  readonly onInspectCatalogueService: (serviceId: string) => void;
}

function RecommendedServiceRow({ item, onInspectCatalogueService }: ServiceRowProps) {
  const { component, service } = item;

  return (
    <li className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold text-slate-950">
            {service ? service.name : component.catalogueServiceId}
          </span>
          <StatusBadge
            label={component.inclusionTier === 'core' ? 'Core' : 'Optional'}
            tone={component.inclusionTier === 'core' ? 'emerald' : 'slate'}
            className="px-2 py-0.5 text-[11px]"
          />
        </div>
        <p className="text-xs text-slate-600">
          {component.componentRole}
          {service ? ` · ${getCategoryName(service.categoryId)}` : ''} ·{' '}
          {formatMonthWindow(component.startMonth, component.endMonth)} (
          {getCadenceLabel(component.cadence)})
        </p>
      </div>

      {service && (
        <button
          type="button"
          onClick={() => {
            onInspectCatalogueService(service.id);
          }}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-800 hover:text-white"
        >
          <span>Inspect catalogue service</span>
          <ArrowRightIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </li>
  );
}

interface RecommendationDetailModalProps {
  readonly recommendation: ProgrammeRecommendation | null;
  readonly isSuspended: boolean;
  readonly onClose: () => void;
  readonly onInspectCatalogueService: (serviceId: string) => void;
}

export function RecommendationDetailModal({
  recommendation,
  isSuspended,
  onClose,
  onInspectCatalogueService,
}: RecommendationDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const activeId = recommendation?.templateId ?? null;

  useEffect(() => {
    if (!activeId) {
      return;
    }

    openerRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
      openerRef.current?.focus();
    };
  }, [activeId]);

  useEffect(() => {
    if (!activeId || isSuspended) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) {
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) {
          return;
        }
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeId, isSuspended, onClose]);

  if (!recommendation) {
    return null;
  }

  const { coreComponents, optionalComponents } = recommendation.resolvedTemplate;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-[1px] sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (!isSuspended && event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recommendation-detail-title"
        aria-describedby="recommendation-detail-summary"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-lg bg-slate-900 px-2.5 py-0.5 text-xs font-bold text-white">
                Rank #{recommendation.rank}
              </span>
              <StatusBadge
                label={recommendation.classificationLabel}
                tone={
                  recommendation.classification === 'strong_alignment' ||
                  recommendation.classification === 'good_alignment'
                    ? 'emerald'
                    : recommendation.classification === 'partial_alignment'
                      ? 'amber'
                      : 'slate'
                }
                className="px-2.5 py-0.5 text-[11px]"
              />
              {recommendation.overallScore !== null && (
                <StatusBadge
                  label={`Score ${String(recommendation.overallScore)} / 100`}
                  tone="slate"
                  className="px-2.5 py-0.5 text-[11px]"
                />
              )}
            </div>
            <h2
              id="recommendation-detail-title"
              className="text-lg font-bold text-slate-950 sm:text-xl"
            >
              {recommendation.templateName}
            </h2>
            <p className="text-xs font-medium text-emerald-800">
              {getTemplateCategoryName(recommendation.categoryId)} ·{' '}
              {recommendation.assessedDimensionCount} of{' '}
              {recommendation.totalDimensionCount} dimensions assessed
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close recommendation details"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <CloseIcon className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Why Recommended & Ranking Rationale */}
          <section className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-4">
            <h3 className="text-xs font-bold tracking-wider text-emerald-950 uppercase">
              Why This Programme Is Recommended
            </h3>
            <p
              id="recommendation-detail-summary"
              className="text-sm font-medium leading-relaxed text-slate-900"
            >
              {recommendation.rankingExplanation}
            </p>
            {recommendation.positiveReasons.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
                {recommendation.positiveReasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            )}
          </section>

          {/* Explainable Scoring Breakdown */}
          <RecommendationReasoning
            scoringBreakdown={recommendation.scoringBreakdown}
            budgetAssessment={recommendation.budgetAssessment}
          />

          {/* Corporate Objective Alignment & Unaddressed Requirements */}
          {recommendation.objectiveAlignments.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Corporate Objective Alignment
              </h3>
              <ul className="space-y-2">
                {recommendation.objectiveAlignments.map((item) => (
                  <li
                    key={item.objectiveId}
                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-950">
                        {item.objectiveLabel}
                      </span>
                      <StatusBadge
                        label={
                          item.matchStrength === 'core'
                            ? 'Matched (Core)'
                            : item.matchStrength === 'optional'
                              ? 'Matched (Optional)'
                              : 'Unaddressed'
                        }
                        tone={
                          item.matchStrength === 'core'
                            ? 'emerald'
                            : item.matchStrength === 'optional'
                              ? 'amber'
                              : 'slate'
                        }
                        className="px-2 py-0.5 text-[11px]"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      {item.note}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Compatibility Summary Grid */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              Workforce, Delivery &amp; Duration Compatibility
            </h3>
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Workforce Fit
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {recommendation.workforceCompatibility.label}
                </dd>
                <p className="mt-1 text-xs text-slate-700">
                  {recommendation.workforceCompatibility.explanation}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Delivery Fit
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {recommendation.deliveryCompatibility.label}
                </dd>
                <p className="mt-1 text-xs text-slate-700">
                  {recommendation.deliveryCompatibility.explanation}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Duration Fit
                </dt>
                <dd className="mt-1 text-sm font-bold text-slate-950">
                  {recommendation.durationCompatibility.label}
                </dd>
                <p className="mt-1 text-xs text-slate-700">
                  {recommendation.durationCompatibility.explanation}
                </p>
              </div>
            </dl>
          </section>

          {/* Existing Programme Overlap */}
          {recommendation.existingProgrammeOverlaps.length > 0 && (
            <section className="space-y-2.5 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              <h3 className="text-xs font-bold tracking-wider text-amber-950 uppercase">
                Existing Programme Overlap &amp; Clarifications
              </h3>
              <ul className="space-y-2 text-xs leading-relaxed text-amber-950">
                {recommendation.existingProgrammeOverlaps.map((overlap) => (
                  <li key={`${overlap.objectiveLabel}-${overlap.status}`}>
                    <strong className="font-semibold">{overlap.objectiveLabel}: </strong>
                    {overlap.explanation}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Resolved Core & Optional Catalogue Services */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-emerald-900 uppercase">
              Core Services ({coreComponents.length})
            </h3>
            <ul className="space-y-2">
              {coreComponents.map((item) => (
                <RecommendedServiceRow
                  key={item.component.id}
                  item={item}
                  onInspectCatalogueService={onInspectCatalogueService}
                />
              ))}
            </ul>
          </section>

          {optionalComponents.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Optional Add-On Services ({optionalComponents.length})
              </h3>
              <ul className="space-y-2">
                {optionalComponents.map((item) => (
                  <RecommendedServiceRow
                    key={item.component.id}
                    item={item}
                    onInspectCatalogueService={onInspectCatalogueService}
                  />
                ))}
              </ul>
            </section>
          )}

          {/* Unaddressed Requirements & Clarifications */}
          {(recommendation.unaddressedRequirements.length > 0 ||
            recommendation.clarificationsRequired.length > 0 ||
            recommendation.uncertainties.length > 0) && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {recommendation.unaddressedRequirements.length > 0 && (
                <section className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Unaddressed Requirements
                  </h3>
                  <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                    {recommendation.unaddressedRequirements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}

              {(recommendation.clarificationsRequired.length > 0 ||
                recommendation.uncertainties.length > 0) && (
                <section className="space-y-2 rounded-xl border border-slate-200 p-4">
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Clarifications &amp; Uncertainties
                  </h3>
                  <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                    {recommendation.clarificationsRequired.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                    {recommendation.uncertainties.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}

          {/* Assumptions & Limitations */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Assumptions
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                {recommendation.assumptions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Programme Limitations
              </h3>
              <ul className="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                {recommendation.limitations.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          {/* Disclaimer */}
          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-950">
            <strong className="font-semibold">Recommendation Disclaimer: </strong>
            {RECOMMENDATION_DISCLAIMER}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            Back to Recommendations
          </button>
        </div>
      </div>
    </div>
  );
}
