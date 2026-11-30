import { useState, type SyntheticEvent } from 'react';
import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { getServicePricingRule } from '../../data/servicePricing';
import { getCategoryName } from '../../domain/catalogue/catalogueEngine';
import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import {
  MAX_ELIGIBLE_EMPLOYEES,
  MAX_PARTICIPATION_PERCENT,
  MAX_SERVICE_QUANTITY,
  MIN_ELIGIBLE_EMPLOYEES,
  MIN_PARTICIPATION_PERCENT,
  MIN_SERVICE_QUANTITY,
} from '../../domain/pricing/pricingValidation';
import { MAX_SEGMENTS } from '../../domain/segmentation/segmentationValidation';
import { getAvailableServicesForSegment } from '../../domain/segmentation/serviceAllocation';
import type { SegmentPatch, ServiceAllocationPatch } from '../../hooks/useSegmentation';
import type {
  SegmentCostSummary,
  SegmentedProgrammeState,
  ServiceAllocationOrigin,
  TierServiceInclusion,
  WorkforceSegment,
} from '../../types/segmentation';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

const ORIGIN_BADGE: Readonly<
  Record<
    ServiceAllocationOrigin,
    { readonly label: string; readonly tone: 'emerald' | 'slate' | 'amber' }
  >
> = {
  corporate_wide: { label: 'Corporate-Wide', tone: 'emerald' },
  tier_included: { label: 'Tier Included', tone: 'slate' },
  tier_optional: { label: 'Tier Optional', tone: 'amber' },
  segment_specific: { label: 'Segment Specific', tone: 'emerald' },
  segment_optional: { label: 'Segment Optional', tone: 'amber' },
};

interface SegmentCardProps {
  readonly segment: WorkforceSegment;
  readonly summary: SegmentCostSummary | undefined;
  readonly state: SegmentedProgrammeState;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly canRemove: boolean;
  readonly onUpdateSegment: (segmentId: string, patch: SegmentPatch) => void;
  readonly onRemoveSegment: (segmentId: string) => void;
  readonly onAddSegmentService: (
    segmentId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => void;
  readonly onUpdateSegmentService: (
    segmentId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly onRemoveSegmentService: (segmentId: string, serviceId: string) => void;
  readonly onToggleExclusion: (segmentId: string, serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

function SegmentCard({
  segment,
  summary,
  state,
  fieldErrors,
  canRemove,
  onUpdateSegment,
  onRemoveSegment,
  onAddSegmentService,
  onUpdateSegmentService,
  onRemoveSegmentService,
  onToggleExclusion,
  onInspectService,
}: SegmentCardProps) {
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedInclusion, setSelectedInclusion] =
    useState<TierServiceInclusion>('included');

  const availableAddons = getAvailableServicesForSegment(
    segment,
    state,
    CATALOGUE_SERVICES,
  );
  const nameError = fieldErrors[`segment-name-${segment.id}`];
  const countError = fieldErrors[`segment-count-${segment.id}`];

  const handleAddAddon = () => {
    if (!selectedServiceId) {
      return;
    }
    onAddSegmentService(segment.id, selectedServiceId, selectedInclusion);
    setSelectedServiceId('');
  };

  return (
    <Card as="article" className="space-y-4 border-slate-200 bg-white p-4 sm:p-5">
      {/* Segment Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-950">
              {segment.name || 'Unnamed segment'}
            </h3>
            {summary && (
              <StatusBadge
                label={`${String(summary.shareOfWorkforcePercent)}% of workforce`}
                tone="slate"
                className="px-2 py-0.5 text-[11px]"
              />
            )}
            {summary && !summary.isEstimateComplete && (
              <StatusBadge
                label="Partial (Unpriced)"
                tone="amber"
                className="px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
          {summary && (
            <p className="text-xs text-slate-600">
              Effective cost:{' '}
              <strong className="font-semibold text-slate-900">
                {formatInrAmount(summary.totalEffectiveCostInr)}
              </strong>{' '}
              ({formatInrAmount(summary.effectiveCostPerEmployeeInr)}/emp) · Direct tier
              &amp; segment add-ons:{' '}
              <strong className="font-semibold text-slate-900">
                {formatInrAmount(summary.segmentDirectCostInr)}
              </strong>
            </p>
          )}
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => {
              onRemoveSegment(segment.id);
            }}
            aria-label={`Remove segment ${segment.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-900"
          >
            <CloseIcon className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Segment Editable Fields */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor={`seg-name-${segment.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Segment name
          </label>
          <input
            id={`seg-name-${segment.id}`}
            type="text"
            value={segment.name}
            aria-invalid={Boolean(nameError)}
            onChange={(event) => {
              onUpdateSegment(segment.id, { name: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
          />
          {nameError && (
            <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
              {nameError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`seg-count-${segment.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Assigned employees
          </label>
          <input
            id={`seg-count-${segment.id}`}
            type="number"
            min={MIN_ELIGIBLE_EMPLOYEES}
            max={MAX_ELIGIBLE_EMPLOYEES}
            step={1}
            value={segment.employeeCount}
            aria-invalid={Boolean(countError)}
            onChange={(event) => {
              const parsed = Number(event.target.value);
              onUpdateSegment(segment.id, {
                employeeCount: Number.isNaN(parsed) ? 0 : Math.round(parsed),
              });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
          />
          {countError && (
            <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
              {countError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`seg-tier-${segment.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Benefit tier
          </label>
          <select
            id={`seg-tier-${segment.id}`}
            value={segment.tierId}
            onChange={(event) => {
              onUpdateSegment(segment.id, { tierId: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
          >
            {state.tiers.map((tier) => (
              <option key={tier.id} value={tier.id}>
                {tier.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor={`seg-desc-${segment.id}`}
          className="mb-1 block text-[11px] font-semibold text-slate-700"
        >
          Segment description
        </label>
        <input
          id={`seg-desc-${segment.id}`}
          type="text"
          value={segment.description}
          onChange={(event) => {
            onUpdateSegment(segment.id, { description: event.target.value });
          }}
          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
        />
      </div>

      {/* Effective Services & Exclusions */}
      {summary && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <p className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
            Allocated Services for This Segment ({summary.effectiveServices.length})
          </p>

          <ul className="space-y-2">
            {summary.effectiveServices.map((item) => {
              const badge = ORIGIN_BADGE[item.origin];
              const isSegmentSpecific =
                item.origin === 'segment_specific' || item.origin === 'segment_optional';
              const rule = getServicePricingRule(item.serviceId);

              return (
                <li
                  key={`${segment.id}-${item.serviceId}`}
                  className={cn(
                    'space-y-2 rounded-xl border p-3 text-xs',
                    item.isExcludedBySegment
                      ? 'border-slate-200 bg-slate-50/70 opacity-75'
                      : 'border-slate-200 bg-white',
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onInspectService(item.serviceId);
                        }}
                        className={cn(
                          'text-left font-semibold text-emerald-950 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-800',
                          item.isExcludedBySegment && 'line-through',
                        )}
                      >
                        {item.serviceName}
                      </button>
                      <StatusBadge
                        label={item.isExcludedBySegment ? 'Excluded' : badge.label}
                        tone={item.isExcludedBySegment ? 'slate' : badge.tone}
                        className="px-2 py-0.5 text-[10px]"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      {!item.isExcludedBySegment && (
                        <span className="font-semibold text-slate-900">
                          {item.coveredByCorporateWide
                            ? 'Included in corporate-wide'
                            : item.lineItem?.totalDurationCostInr !== null &&
                                item.lineItem !== null
                              ? formatInrAmount(item.lineItem.totalDurationCostInr)
                              : 'Unpriced'}
                        </span>
                      )}

                      {isSegmentSpecific ? (
                        <button
                          type="button"
                          onClick={() => {
                            onRemoveSegmentService(segment.id, item.serviceId);
                          }}
                          className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-900"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            onToggleExclusion(segment.id, item.serviceId);
                          }}
                          className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          {item.isExcludedBySegment ? 'Re-include' : 'Exclude'}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Inline parameter editing for segment-specific add-ons */}
                  {isSegmentSpecific && !item.isExcludedBySegment && (
                    <div className="grid grid-cols-1 gap-2 border-t border-slate-100 pt-2 sm:grid-cols-2">
                      {rule?.supportsParticipationConfig && (
                        <div>
                          <label
                            htmlFor={`seg-pct-${segment.id}-${item.serviceId}`}
                            className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                          >
                            Participation (%)
                          </label>
                          <input
                            id={`seg-pct-${segment.id}-${item.serviceId}`}
                            type="number"
                            min={MIN_PARTICIPATION_PERCENT}
                            max={MAX_PARTICIPATION_PERCENT}
                            step={1}
                            value={item.config.participationPercent}
                            onChange={(event) => {
                              const parsed = Number(event.target.value);
                              onUpdateSegmentService(segment.id, item.serviceId, {
                                participationPercent: Number.isNaN(parsed)
                                  ? 0
                                  : Math.round(parsed),
                              });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                      )}
                      {rule?.supportsQuantityConfig && (
                        <div>
                          <label
                            htmlFor={`seg-qty-${segment.id}-${item.serviceId}`}
                            className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                          >
                            Events / sessions
                          </label>
                          <input
                            id={`seg-qty-${segment.id}-${item.serviceId}`}
                            type="number"
                            min={MIN_SERVICE_QUANTITY}
                            max={MAX_SERVICE_QUANTITY}
                            step={1}
                            value={item.config.quantity}
                            onChange={(event) => {
                              const parsed = Number(event.target.value);
                              onUpdateSegmentService(segment.id, item.serviceId, {
                                quantity: Number.isNaN(parsed) ? 0 : Math.round(parsed),
                              });
                            }}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Add Segment-Specific Service */}
      {availableAddons.length > 0 && (
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <p className="text-[11px] font-bold text-slate-800">
            Add Segment-Specific Service to {segment.name}
          </p>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor={`add-seg-svc-${segment.id}`} className="sr-only">
              Select service for {segment.name}
            </label>
            <select
              id={`add-seg-svc-${segment.id}`}
              value={selectedServiceId}
              onChange={(event) => {
                setSelectedServiceId(event.target.value);
              }}
              className="w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            >
              <option value="">Choose active Catalogue service...</option>
              {availableAddons.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} ({getCategoryName(svc.categoryId)})
                </option>
              ))}
            </select>

            <div className="flex shrink-0 items-center gap-2">
              <label htmlFor={`add-seg-inc-${segment.id}`} className="sr-only">
                Inclusion mode
              </label>
              <select
                id={`add-seg-inc-${segment.id}`}
                value={selectedInclusion}
                onChange={(event) => {
                  setSelectedInclusion(
                    event.target.value === 'optional' ? 'optional' : 'included',
                  );
                }}
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              >
                <option value="included">Segment Specific</option>
                <option value="optional">Optional Benefit</option>
              </select>

              <button
                type="button"
                disabled={!selectedServiceId}
                onClick={handleAddAddon}
                className="shrink-0 whitespace-nowrap rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
              >
                Add Service
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

interface SegmentManagerPanelProps {
  readonly state: SegmentedProgrammeState;
  readonly segmentSummaries: readonly SegmentCostSummary[];
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly unallocatedEmployeeCount: number;
  readonly onAddSegment: (
    name: string,
    description: string,
    employeeCount: number,
    tierId: string,
  ) => boolean;
  readonly onUpdateSegment: (segmentId: string, patch: SegmentPatch) => void;
  readonly onRemoveSegment: (segmentId: string) => boolean;
  readonly onApplyEntireWorkforcePreset: () => void;
  readonly onAddSegmentService: (
    segmentId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => boolean;
  readonly onUpdateSegmentService: (
    segmentId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly onRemoveSegmentService: (segmentId: string, serviceId: string) => void;
  readonly onToggleExclusion: (segmentId: string, serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

export function SegmentManagerPanel({
  state,
  segmentSummaries,
  fieldErrors,
  unallocatedEmployeeCount,
  onAddSegment,
  onUpdateSegment,
  onRemoveSegment,
  onApplyEntireWorkforcePreset,
  onAddSegmentService,
  onUpdateSegmentService,
  onRemoveSegmentService,
  onToggleExclusion,
  onInspectService,
}: SegmentManagerPanelProps) {
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCount, setNewCount] = useState(
    unallocatedEmployeeCount > 0 ? String(unallocatedEmployeeCount) : '25',
  );
  const [newTierId, setNewTierId] = useState(state.tiers[0]?.id ?? '');

  const summaryById = new Map(segmentSummaries.map((s) => [s.segmentId, s]));

  const handleCreateSegment = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedCount = Number(newCount);
    const created = onAddSegment(
      newName,
      newDescription,
      Number.isNaN(parsedCount) ? 0 : parsedCount,
      newTierId || (state.tiers[0]?.id ?? ''),
    );
    if (created) {
      setNewName('');
      setNewDescription('');
    }
  };

  return (
    <section aria-labelledby="segments-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="segments-heading" className="text-base font-bold text-slate-950">
            Workforce Segments ({state.segments.length})
          </h2>
          <p className="text-xs text-slate-600">
            Assign employee counts, benefit tiers, segment-specific benefits, or
            exclusions per cohort.
          </p>
        </div>

        <button
          type="button"
          onClick={onApplyEntireWorkforcePreset}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
        >
          Use Single &ldquo;Entire Workforce&rdquo; Segment
        </button>
      </div>

      <div className="space-y-4">
        {state.segments.map((segment) => (
          <SegmentCard
            key={segment.id}
            segment={segment}
            summary={summaryById.get(segment.id)}
            state={state}
            fieldErrors={fieldErrors}
            canRemove={state.segments.length > 1}
            onUpdateSegment={onUpdateSegment}
            onRemoveSegment={onRemoveSegment}
            onAddSegmentService={onAddSegmentService}
            onUpdateSegmentService={onUpdateSegmentService}
            onRemoveSegmentService={onRemoveSegmentService}
            onToggleExclusion={onToggleExclusion}
            onInspectService={onInspectService}
          />
        ))}
      </div>

      {/* Add New Segment Form */}
      {state.segments.length < MAX_SEGMENTS && (
        <Card className="border-emerald-200/80 bg-emerald-50/30 p-4 sm:p-5">
          <form onSubmit={handleCreateSegment} className="space-y-3">
            <h3 className="text-xs font-bold tracking-wide text-emerald-950 uppercase">
              Add Custom Workforce Segment
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="new-segment-name"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  New segment name
                </label>
                <input
                  id="new-segment-name"
                  type="text"
                  placeholder="e.g. Voluntary Fitness Cohort"
                  value={newName}
                  onChange={(event) => {
                    setNewName(event.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="new-segment-count"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  Employee count
                </label>
                <input
                  id="new-segment-count"
                  type="number"
                  min={MIN_ELIGIBLE_EMPLOYEES}
                  max={MAX_ELIGIBLE_EMPLOYEES}
                  value={newCount}
                  onChange={(event) => {
                    setNewCount(event.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="new-segment-tier"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  Assigned benefit tier
                </label>
                <select
                  id="new-segment-tier"
                  value={newTierId || (state.tiers[0]?.id ?? '')}
                  onChange={(event) => {
                    setNewTierId(event.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                >
                  {state.tiers.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <label htmlFor="new-segment-desc" className="sr-only">
                New segment description
              </label>
              <input
                id="new-segment-desc"
                type="text"
                placeholder="Optional description (e.g. role, location, or voluntary opt-in notes)"
                value={newDescription}
                onChange={(event) => {
                  setNewDescription(event.target.value);
                }}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              />
              <button
                type="submit"
                disabled={newName.trim().length < 2}
                className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
              >
                Add Segment
              </button>
            </div>
          </form>
        </Card>
      )}
    </section>
  );
}
