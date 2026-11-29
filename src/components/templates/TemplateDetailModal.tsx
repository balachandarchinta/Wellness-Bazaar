import { useEffect, useRef } from 'react';
import { TEMPLATE_DATA_DISCLAIMER } from '../../data/programmeTemplates';
import {
  getCategoryName,
  getDeliveryModeLabel,
  getFamilyApplicabilityLabel,
  getLocationApplicabilityLabel,
} from '../../domain/catalogue/catalogueEngine';
import {
  formatDurationLabel,
  formatMonthWindow,
  getCadenceLabel,
  getProgrammeTypeLabel,
  getTemplateCategoryName,
} from '../../domain/templates/templateEngine';
import type {
  ResolvedProgrammeTemplate,
  ResolvedTemplateComponent,
} from '../../types/programmeTemplate';
import { ArrowRightIcon, CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ComponentCardProps {
  readonly item: ResolvedTemplateComponent;
  readonly onInspectCatalogueService: (serviceId: string) => void;
}

function ResolvedComponentRow({ item, onInspectCatalogueService }: ComponentCardProps) {
  const { component, service } = item;

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-bold text-slate-950">
              {service
                ? service.name
                : `Missing service (${component.catalogueServiceId})`}
            </span>
            <StatusBadge
              label={component.inclusionTier === 'core' ? 'Core' : 'Optional'}
              tone={component.inclusionTier === 'core' ? 'emerald' : 'slate'}
              className="px-2 py-0.5 text-[11px]"
            />
          </div>
          <p className="text-xs font-semibold text-emerald-800">
            {component.componentRole}
            {service ? ` · ${getCategoryName(service.categoryId)}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 font-semibold text-slate-800">
            {formatMonthWindow(component.startMonth, component.endMonth)}
          </span>
          <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-medium text-emerald-950">
            {getCadenceLabel(component.cadence)}
          </span>
        </div>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-slate-700">
        {component.componentDescription}
      </p>

      <dl className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-600 sm:grid-cols-2">
        {component.quantityOrFrequency && (
          <div>
            <dt className="font-semibold text-slate-700">Frequency / Allocation</dt>
            <dd className="text-slate-800">{component.quantityOrFrequency}</dd>
          </div>
        )}
        <div>
          <dt className="font-semibold text-slate-700">Applicable Audience</dt>
          <dd className="text-slate-800">{component.applicableAudience}</dd>
        </div>
        {component.cadenceDetail && (
          <div>
            <dt className="font-semibold text-slate-700">Cadence Detail</dt>
            <dd className="text-slate-800">{component.cadenceDetail}</dd>
          </div>
        )}
        {service && (
          <div>
            <dt className="font-semibold text-slate-700">Delivery Modes</dt>
            <dd className="text-slate-800">
              {service.deliveryModes.map((mode) => getDeliveryModeLabel(mode)).join(', ')}
            </dd>
          </div>
        )}
      </dl>

      {service && (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={() => {
              onInspectCatalogueService(service.id);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700/25 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-800 hover:text-white"
          >
            <span>Inspect catalogue service</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </li>
  );
}

interface TemplateDetailModalProps {
  readonly resolvedTemplate: ResolvedProgrammeTemplate | null;
  readonly isSuspended: boolean;
  readonly onClose: () => void;
  readonly onInspectCatalogueService: (serviceId: string) => void;
}

export function TemplateDetailModal({
  resolvedTemplate,
  isSuspended,
  onClose,
  onInspectCatalogueService,
}: TemplateDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const templateId = resolvedTemplate?.template.id ?? null;

  // Capture opener and focus close button on initial template open
  useEffect(() => {
    if (!templateId) {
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
  }, [templateId]);

  // Keyboard handling (suspended when nested ServiceDetailModal is active)
  useEffect(() => {
    if (!templateId || isSuspended) {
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
  }, [templateId, isSuspended, onClose]);

  if (!resolvedTemplate) {
    return null;
  }

  const { template, coreComponents, optionalComponents } = resolvedTemplate;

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
        aria-labelledby="template-detail-title"
        aria-describedby="template-detail-summary"
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge
                label={getTemplateCategoryName(template.categoryId)}
                tone="emerald"
                className="px-2.5 py-0.5 text-[11px]"
              />
              <StatusBadge
                label="Illustrative Programme Template"
                tone="amber"
                className="px-2.5 py-0.5 text-[11px]"
              />
            </div>
            <h2
              id="template-detail-title"
              className="text-lg font-bold text-slate-950 sm:text-xl"
            >
              {template.name}
            </h2>
            <p className="text-xs font-medium text-emerald-800">
              {getProgrammeTypeLabel(template.programmeType)} · Default{' '}
              {formatDurationLabel(template.defaultDurationMonths)}
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close template details"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100"
          >
            <CloseIcon className="h-4 w-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Overview & Objectives */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-600 uppercase">
              Programme Scope &amp; Objectives
            </h3>
            <p
              id="template-detail-summary"
              className="text-sm leading-relaxed text-slate-800"
            >
              {template.detailedDescription}
            </p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-800">
              {template.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </section>

          {/* Configuration summary */}
          <section aria-label="Programme configuration">
            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Supported Durations
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {template.supportedDurations
                    .map((months) => formatDurationLabel(months))
                    .join(' · ')}{' '}
                  (default {formatDurationLabel(template.defaultDurationMonths)})
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Delivery Modes
                </dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {template.deliveryModes.map((mode) => (
                    <span
                      key={mode}
                      className="rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-950"
                    >
                      {getDeliveryModeLabel(mode)}
                    </span>
                  ))}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Target Audience
                </dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {template.targetWorkforce}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Eligibility &amp; Applicability
                </dt>
                <dd className="mt-1 text-sm text-slate-800">
                  {template.eligibilitySummary}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Family Applicability
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {getFamilyApplicabilityLabel(template.familyApplicability)}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <dt className="text-xs font-semibold text-slate-600 uppercase">
                  Location Reach
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-950">
                  {getLocationApplicabilityLabel(template.locationApplicability)}
                </dd>
              </div>
            </dl>
          </section>

          {/* Core Components */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wider text-emerald-900 uppercase">
                Core Programme Components ({coreComponents.length})
              </h3>
              <span className="text-xs text-slate-600">
                Resolved live from Phase 6 Wellness Catalogue
              </span>
            </div>
            <ul className="space-y-3">
              {coreComponents.map((item) => (
                <ResolvedComponentRow
                  key={item.component.id}
                  item={item}
                  onInspectCatalogueService={onInspectCatalogueService}
                />
              ))}
            </ul>
          </section>

          {/* Optional Components */}
          {optionalComponents.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                Optional Add-On Components ({optionalComponents.length})
              </h3>
              <ul className="space-y-3">
                {optionalComponents.map((item) => (
                  <ResolvedComponentRow
                    key={item.component.id}
                    item={item}
                    onInspectCatalogueService={onInspectCatalogueService}
                  />
                ))}
              </ul>
            </section>
          )}

          {/* Programme Timeline & Milestones */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              Illustrative Rollout Timeline ({template.defaultDurationMonths} Months)
            </h3>
            <ol className="space-y-2.5">
              {template.milestones.map((milestone) => (
                <li
                  key={milestone.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5"
                >
                  <span className="inline-flex shrink-0 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-950">
                    Month {milestone.month}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-bold text-slate-950">{milestone.title}</p>
                    <p className="text-xs leading-relaxed text-slate-700">
                      {milestone.description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Limitations */}
          <section className="space-y-2 rounded-xl border border-slate-200 p-4">
            <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              Programme Limitations &amp; Scope Boundaries
            </h3>
            <ul className="list-disc space-y-1.5 pl-4 text-sm text-slate-800">
              {template.limitations.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          {/* Disclaimer */}
          <section className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-xs leading-relaxed text-amber-950">
            <strong className="font-semibold">Illustrative Data Disclaimer: </strong>
            {template.dataDisclaimer ?? TEMPLATE_DATA_DISCLAIMER}
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-slate-200 bg-slate-50 px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-900"
          >
            Back to Templates
          </button>
        </div>
      </div>
    </div>
  );
}
