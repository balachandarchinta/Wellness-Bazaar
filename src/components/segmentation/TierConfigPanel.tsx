import { useState, type SyntheticEvent } from 'react';
import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { getServicePricingRule } from '../../data/servicePricing';
import {
  getCategoryName,
  getDeliveryModeLabel,
} from '../../domain/catalogue/catalogueEngine';
import { isValidDeliveryMode } from '../../domain/catalogue/catalogueValidation';
import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import {
  MAX_PARTICIPATION_PERCENT,
  MAX_SERVICE_QUANTITY,
  MIN_PARTICIPATION_PERCENT,
  MIN_SERVICE_QUANTITY,
} from '../../domain/pricing/pricingValidation';
import { MAX_TIERS } from '../../domain/segmentation/segmentationValidation';
import { getAvailableServicesForTier } from '../../domain/segmentation/serviceAllocation';
import type { ServiceAllocationPatch, TierPatch } from '../../hooks/useSegmentation';
import type {
  BenefitTier,
  SegmentedProgrammeState,
  TierCostSummary,
  TierServiceInclusion,
} from '../../types/segmentation';
import { Card } from '../Card';
import { CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface TierEditorCardProps {
  readonly tier: BenefitTier;
  readonly summary: TierCostSummary | undefined;
  readonly state: SegmentedProgrammeState;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly canRemove: boolean;
  readonly onUpdateTier: (tierId: string, patch: TierPatch) => void;
  readonly onRemoveTier: (tierId: string) => void;
  readonly onAddTierService: (
    tierId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => void;
  readonly onUpdateTierService: (
    tierId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly onRemoveTierService: (tierId: string, serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

function TierEditorCard({
  tier,
  summary,
  state,
  fieldErrors,
  canRemove,
  onUpdateTier,
  onRemoveTier,
  onAddTierService,
  onUpdateTierService,
  onRemoveTierService,
  onInspectService,
}: TierEditorCardProps) {
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedInclusion, setSelectedInclusion] =
    useState<TierServiceInclusion>('included');

  const serviceMap = new Map(CATALOGUE_SERVICES.map((s) => [s.id, s]));
  const availableServices = getAvailableServicesForTier(tier, state, CATALOGUE_SERVICES);
  const nameError = fieldErrors[`tier-name-${tier.id}`];

  const handleAdd = () => {
    if (!selectedServiceId) {
      return;
    }
    onAddTierService(tier.id, selectedServiceId, selectedInclusion);
    setSelectedServiceId('');
  };

  return (
    <Card as="article" className="space-y-4 border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-slate-950">
              {tier.name || 'Unnamed Tier'}
            </h3>
            <StatusBadge
              label={tier.isIllustrativeDefault ? 'Illustrative Default' : 'Customised'}
              tone={tier.isIllustrativeDefault ? 'slate' : 'emerald'}
              className="px-2 py-0.5 text-[11px]"
            />
            {summary && (
              <StatusBadge
                label={`${summary.assignedEmployeeCount.toLocaleString('en-IN')} emp assigned`}
                tone="slate"
                className="px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
          {summary && (
            <p className="text-xs text-slate-600">
              Benchmark cost:{' '}
              <strong className="font-semibold text-slate-950">
                {formatInrAmount(summary.benchmarkCostPerEmployeeInr)}/emp
              </strong>{' '}
              (includes corporate-wide foundation) · Tier-only add-on total across
              assigned segments:{' '}
              <strong className="font-semibold text-slate-950">
                {formatInrAmount(summary.tierDirectCostInr)}
              </strong>
            </p>
          )}
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => {
              onRemoveTier(tier.id);
            }}
            aria-label={`Remove tier ${tier.name}`}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-900"
          >
            <CloseIcon className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {/* Tier Name & Description */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2">
        <div>
          <label
            htmlFor={`tier-name-${tier.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Tier name
          </label>
          <input
            id={`tier-name-${tier.id}`}
            type="text"
            value={tier.name}
            aria-invalid={Boolean(nameError)}
            onChange={(event) => {
              onUpdateTier(tier.id, { name: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          />
          {nameError && (
            <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
              {nameError}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={`tier-desc-${tier.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Tier description
          </label>
          <input
            id={`tier-desc-${tier.id}`}
            type="text"
            value={tier.description}
            onChange={(event) => {
              onUpdateTier(tier.id, { description: event.target.value });
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
          />
        </div>
      </div>

      {/* Tier-Specific Services */}
      <div className="space-y-2 border-t border-slate-100 pt-3">
        <p className="text-[11px] font-bold tracking-wide text-slate-700 uppercase">
          Tier-Level Services ({tier.services.length}) · Plus{' '}
          {state.corporateWideServices.length} Shared Corporate-Wide
        </p>

        {tier.services.length === 0 ? (
          <p className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-600">
            No extra tier services configured yet. Segments on this tier receive the
            shared corporate-wide baseline.
          </p>
        ) : (
          <ul className="space-y-2">
            {tier.services.map((assignment) => {
              const service = serviceMap.get(assignment.serviceId);
              const rule = getServicePricingRule(assignment.serviceId);
              if (!service) {
                return null;
              }
              return (
                <li
                  key={`${tier.id}-${assignment.serviceId}`}
                  className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/40 p-3 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onInspectService(service.id);
                        }}
                        className="text-left font-semibold text-emerald-950 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-800"
                      >
                        {service.name}
                      </button>
                      <StatusBadge
                        label={
                          assignment.inclusion === 'included' ? 'Included' : 'Optional'
                        }
                        tone={assignment.inclusion === 'included' ? 'emerald' : 'amber'}
                        className="px-2 py-0.5 text-[10px]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onRemoveTierService(tier.id, service.id);
                      }}
                      aria-label={`Remove ${service.name} from ${tier.name}`}
                      className="rounded-md border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-900"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`tier-inc-${tier.id}-${service.id}`}
                        className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                      >
                        Tier inclusion
                      </label>
                      <select
                        id={`tier-inc-${tier.id}-${service.id}`}
                        value={assignment.inclusion}
                        onChange={(event) => {
                          onUpdateTierService(tier.id, service.id, {
                            inclusion:
                              event.target.value === 'optional' ? 'optional' : 'included',
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                      >
                        <option value="included">Tier Included</option>
                        <option value="optional">Tier Optional</option>
                      </select>
                    </div>

                    {service.deliveryModes.length > 1 && (
                      <div>
                        <label
                          htmlFor={`tier-del-${tier.id}-${service.id}`}
                          className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                        >
                          Delivery mode
                        </label>
                        <select
                          id={`tier-del-${tier.id}-${service.id}`}
                          value={assignment.deliveryMode}
                          onChange={(event) => {
                            if (isValidDeliveryMode(event.target.value)) {
                              onUpdateTierService(tier.id, service.id, {
                                deliveryMode: event.target.value,
                              });
                            }
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {service.deliveryModes.map((mode) => (
                            <option key={mode} value={mode}>
                              {getDeliveryModeLabel(mode)}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {rule?.supportsParticipationConfig && (
                      <div>
                        <label
                          htmlFor={`tier-pct-${tier.id}-${service.id}`}
                          className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                        >
                          Assumed uptake (%)
                        </label>
                        <input
                          id={`tier-pct-${tier.id}-${service.id}`}
                          type="number"
                          min={MIN_PARTICIPATION_PERCENT}
                          max={MAX_PARTICIPATION_PERCENT}
                          step={1}
                          value={assignment.participationPercent}
                          onChange={(event) => {
                            const parsed = Number(event.target.value);
                            onUpdateTierService(tier.id, service.id, {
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
                          htmlFor={`tier-qty-${tier.id}-${service.id}`}
                          className="mb-0.5 block text-[11px] font-semibold text-slate-600"
                        >
                          Sessions / events
                        </label>
                        <input
                          id={`tier-qty-${tier.id}-${service.id}`}
                          type="number"
                          min={MIN_SERVICE_QUANTITY}
                          max={MAX_SERVICE_QUANTITY}
                          step={1}
                          value={assignment.quantity}
                          onChange={(event) => {
                            const parsed = Number(event.target.value);
                            onUpdateTierService(tier.id, service.id, {
                              quantity: Number.isNaN(parsed) ? 0 : Math.round(parsed),
                            });
                          }}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                        />
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        {/* Add Service to Tier */}
        {availableServices.length > 0 && (
          <div className="flex min-w-0 flex-col gap-2 pt-1 sm:flex-row sm:items-center">
            <label htmlFor={`add-tier-svc-${tier.id}`} className="sr-only">
              Select catalogue service to add to {tier.name}
            </label>
            <select
              id={`add-tier-svc-${tier.id}`}
              value={selectedServiceId}
              onChange={(event) => {
                setSelectedServiceId(event.target.value);
              }}
              className="w-full min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
            >
              <option value="">Add Phase 6 Catalogue service to {tier.name}...</option>
              {availableServices.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} ({getCategoryName(svc.categoryId)})
                </option>
              ))}
            </select>

            <div className="flex shrink-0 items-center gap-2">
              <label htmlFor={`add-tier-inc-${tier.id}`} className="sr-only">
                Inclusion type for {tier.name}
              </label>
              <select
                id={`add-tier-inc-${tier.id}`}
                value={selectedInclusion}
                onChange={(event) => {
                  setSelectedInclusion(
                    event.target.value === 'optional' ? 'optional' : 'included',
                  );
                }}
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
              >
                <option value="included">Included</option>
                <option value="optional">Optional</option>
              </select>

              <button
                type="button"
                disabled={!selectedServiceId}
                onClick={handleAdd}
                className="shrink-0 whitespace-nowrap rounded-lg bg-emerald-800 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
              >
                Add to Tier
              </button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

interface TierConfigPanelProps {
  readonly state: SegmentedProgrammeState;
  readonly tierSummaries: readonly TierCostSummary[];
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly onAddTier: (name: string, description: string) => boolean;
  readonly onUpdateTier: (tierId: string, patch: TierPatch) => void;
  readonly onRemoveTier: (tierId: string) => boolean;
  readonly onAddTierService: (
    tierId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => boolean;
  readonly onUpdateTierService: (
    tierId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly onRemoveTierService: (tierId: string, serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

export function TierConfigPanel({
  state,
  tierSummaries,
  fieldErrors,
  onAddTier,
  onUpdateTier,
  onRemoveTier,
  onAddTierService,
  onUpdateTierService,
  onRemoveTierService,
  onInspectService,
}: TierConfigPanelProps) {
  const [newTierName, setNewTierName] = useState('');
  const [newTierDesc, setNewTierDesc] = useState('');
  const summaryById = new Map(tierSummaries.map((t) => [t.tierId, t]));

  const handleCreateTier = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (onAddTier(newTierName, newTierDesc)) {
      setNewTierName('');
      setNewTierDesc('');
    }
  };

  return (
    <section aria-labelledby="tiers-heading" className="space-y-4">
      <div>
        <h2 id="tiers-heading" className="text-base font-bold text-slate-950">
          Configurable Benefit Tiers ({state.tiers.length})
        </h2>
        <p className="text-xs text-slate-600">
          Default tiers (Essential, Enhanced, Comprehensive) are illustrative starting
          points. Rename, modify services, or create custom tiers using active Phase 6
          Catalogue services.
        </p>
      </div>

      <div className="space-y-4">
        {state.tiers.map((tier) => (
          <TierEditorCard
            key={tier.id}
            tier={tier}
            summary={summaryById.get(tier.id)}
            state={state}
            fieldErrors={fieldErrors}
            canRemove={state.tiers.length > 1}
            onUpdateTier={onUpdateTier}
            onRemoveTier={onRemoveTier}
            onAddTierService={onAddTierService}
            onUpdateTierService={onUpdateTierService}
            onRemoveTierService={onRemoveTierService}
            onInspectService={onInspectService}
          />
        ))}
      </div>

      {state.tiers.length < MAX_TIERS && (
        <Card className="border-emerald-200/80 bg-emerald-50/30 p-4 sm:p-5">
          <form onSubmit={handleCreateTier} className="space-y-3">
            <h3 className="text-xs font-bold tracking-wide text-emerald-950 uppercase">
              Create Custom Benefit Tier
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="new-tier-name"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  New tier name
                </label>
                <input
                  id="new-tier-name"
                  type="text"
                  placeholder="e.g. Executive Preventive Plus"
                  value={newTierName}
                  onChange={(event) => {
                    setNewTierName(event.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="new-tier-desc"
                  className="mb-1 block text-[11px] font-semibold text-slate-700"
                >
                  Tier description
                </label>
                <input
                  id="new-tier-desc"
                  type="text"
                  placeholder="Optional description of cohort goals"
                  value={newTierDesc}
                  onChange={(event) => {
                    setNewTierDesc(event.target.value);
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={newTierName.trim().length < 2}
              className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              Create Benefit Tier
            </button>
          </form>
        </Card>
      )}
    </section>
  );
}
