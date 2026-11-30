import { useState } from 'react';
import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { getServicePricingRule } from '../../data/servicePricing';
import { getCategoryName } from '../../domain/catalogue/catalogueEngine';
import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import {
  MAX_PARTICIPATION_PERCENT,
  MAX_SERVICE_QUANTITY,
  MIN_PARTICIPATION_PERCENT,
  MIN_SERVICE_QUANTITY,
} from '../../domain/pricing/pricingValidation';
import type { ServiceAllocationPatch } from '../../hooks/useSegmentation';
import type { CatalogueService } from '../../types/catalogue';
import type { CustomisedServiceConfig } from '../../types/customisation';
import type { ServiceCostLineItem } from '../../types/pricing';
import { Card } from '../Card';
import { CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface CorporateWideServicesPanelProps {
  readonly services: readonly CustomisedServiceConfig[];
  readonly lineItems: readonly ServiceCostLineItem[];
  readonly availableServices: readonly CatalogueService[];
  readonly onAddCorporateService: (serviceId: string) => boolean;
  readonly onUpdateCorporateService: (
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly onRemoveCorporateService: (serviceId: string) => boolean;
  readonly onInspectService: (serviceId: string) => void;
}

export function CorporateWideServicesPanel({
  services,
  lineItems,
  availableServices,
  onAddCorporateService,
  onUpdateCorporateService,
  onRemoveCorporateService,
  onInspectService,
}: CorporateWideServicesPanelProps) {
  const [selectedId, setSelectedId] = useState('');
  const serviceMap = new Map(CATALOGUE_SERVICES.map((s) => [s.id, s]));
  const lineItemMap = new Map(lineItems.map((item) => [item.serviceId, item]));

  const handleAdd = () => {
    if (!selectedId) {
      return;
    }
    if (onAddCorporateService(selectedId)) {
      setSelectedId('');
    }
  };

  return (
    <section aria-labelledby="corp-wide-heading" className="space-y-4">
      <div>
        <h2 id="corp-wide-heading" className="text-base font-bold text-slate-950">
          Shared Corporate-Wide Services ({services.length})
        </h2>
        <p className="text-xs text-slate-600">
          Services here cover all non-excluding allocated segments once at the corporate
          level, preventing double counting across tiers and cohorts.
        </p>
      </div>

      <ul className="space-y-3">
        {services.map((config) => {
          const svc = serviceMap.get(config.serviceId);
          const line = lineItemMap.get(config.serviceId);
          const rule = getServicePricingRule(config.serviceId);
          if (!svc) {
            return null;
          }
          return (
            <li
              key={config.serviceId}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onInspectService(svc.id);
                      }}
                      className="text-left text-sm font-bold text-emerald-950 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-800"
                    >
                      {svc.name}
                    </button>
                    <StatusBadge
                      label={config.isMandatory ? 'Mandatory Core' : 'Corporate-Wide'}
                      tone="emerald"
                      className="px-2 py-0.5 text-[10px]"
                    />
                    {line?.pricingStatus === 'unpriced' && (
                      <StatusBadge
                        label="Unpriced"
                        tone="amber"
                        className="px-2 py-0.5 text-[10px]"
                      />
                    )}
                  </div>
                  <p className="text-slate-600">
                    {getCategoryName(svc.categoryId)} ·{' '}
                    {line?.quantityExplanation ?? 'Applies to non-excluding segments'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-950">
                    {line?.totalDurationCostInr !== null && line !== undefined
                      ? formatInrAmount(line.totalDurationCostInr)
                      : 'Unpriced'}
                  </span>
                  {!config.isMandatory && (
                    <button
                      type="button"
                      onClick={() => {
                        onRemoveCorporateService(svc.id);
                      }}
                      aria-label={`Remove corporate-wide service ${svc.name}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:border-red-300 hover:bg-red-50 hover:text-red-900"
                    >
                      <CloseIcon className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {(rule?.supportsParticipationConfig ?? rule?.supportsQuantityConfig) && (
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-2.5 sm:grid-cols-2">
                  {rule.supportsParticipationConfig && (
                    <div>
                      <label
                        htmlFor={`corp-pct-${svc.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-700"
                      >
                        Corporate coverage / uptake (%)
                      </label>
                      <input
                        id={`corp-pct-${svc.id}`}
                        type="number"
                        min={MIN_PARTICIPATION_PERCENT}
                        max={MAX_PARTICIPATION_PERCENT}
                        step={1}
                        value={config.participationPercent}
                        onChange={(event) => {
                          const parsed = Number(event.target.value);
                          onUpdateCorporateService(svc.id, {
                            participationPercent: Number.isNaN(parsed)
                              ? 0
                              : Math.round(parsed),
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  )}
                  {rule.supportsQuantityConfig && (
                    <div>
                      <label
                        htmlFor={`corp-qty-${svc.id}`}
                        className="mb-1 block text-[11px] font-semibold text-slate-700"
                      >
                        Organisation-wide sessions / events
                      </label>
                      <input
                        id={`corp-qty-${svc.id}`}
                        type="number"
                        min={MIN_SERVICE_QUANTITY}
                        max={MAX_SERVICE_QUANTITY}
                        step={1}
                        value={config.quantity}
                        onChange={(event) => {
                          const parsed = Number(event.target.value);
                          onUpdateCorporateService(svc.id, {
                            quantity: Number.isNaN(parsed) ? 0 : Math.round(parsed),
                          });
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {availableServices.length > 0 && (
        <Card className="space-y-2.5 border-emerald-200/80 bg-emerald-50/30 p-4">
          <p className="text-xs font-bold text-emerald-950 uppercase">
            Add Shared Corporate-Wide Service
          </p>
          <p className="text-xs text-slate-600">
            Adding a service here automatically removes duplicate copies from individual
            tiers and segments so it is never double counted.
          </p>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center">
            <label htmlFor="add-corp-wide-service" className="sr-only">
              Select corporate-wide catalogue service
            </label>
            <select
              id="add-corp-wide-service"
              value={selectedId}
              onChange={(event) => {
                setSelectedId(event.target.value);
              }}
              className="w-full min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
            >
              <option value="">Select active Phase 6 Catalogue service...</option>
              {availableServices.map((svc) => (
                <option key={svc.id} value={svc.id}>
                  {svc.name} ({getCategoryName(svc.categoryId)})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!selectedId}
              onClick={handleAdd}
              className="shrink-0 whitespace-nowrap rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              Add Corporate-Wide
            </button>
          </div>
        </Card>
      )}
    </section>
  );
}
