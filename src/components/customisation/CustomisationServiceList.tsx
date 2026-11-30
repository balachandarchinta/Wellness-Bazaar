import { useState } from 'react';
import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { CADENCE_OPTIONS } from '../../data/programmeTemplates';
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
import { isValidScheduleCadence } from '../../domain/templates/templateValidation';
import type { ServiceConfigPatch } from '../../hooks/useCustomisation';
import type { CatalogueService } from '../../types/catalogue';
import type { CustomisedServiceConfig } from '../../types/customisation';
import type { ServiceCostLineItem } from '../../types/pricing';
import { Card } from '../Card';
import { CloseIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface ServiceConfigRowProps {
  readonly config: CustomisedServiceConfig;
  readonly service: CatalogueService;
  readonly lineItem: ServiceCostLineItem | undefined;
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly onUpdate: (serviceId: string, patch: ServiceConfigPatch) => void;
  readonly onRemove: (serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

function ServiceConfigRow({
  config,
  service,
  lineItem,
  fieldErrors,
  onUpdate,
  onRemove,
  onInspectService,
}: ServiceConfigRowProps) {
  const rule = getServicePricingRule(service.id);
  const participationError = fieldErrors[`participation-${service.id}`];
  const quantityError = fieldErrors[`quantity-${service.id}`];

  return (
    <li className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onInspectService(service.id);
              }}
              className="text-left text-sm font-bold text-emerald-950 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-800"
            >
              {service.name}
            </button>
            <StatusBadge
              label={
                config.isMandatory
                  ? 'Mandatory Core'
                  : config.source === 'catalogue_addon'
                    ? 'Catalogue Add-On'
                    : 'Optional'
              }
              tone={config.isMandatory ? 'emerald' : 'slate'}
              className="px-2 py-0.5 text-[11px]"
            />
            {lineItem?.pricingStatus === 'unpriced' && (
              <StatusBadge
                label="Unpriced"
                tone="amber"
                className="px-2 py-0.5 text-[11px]"
              />
            )}
          </div>
          <p className="text-xs text-slate-600">
            {config.componentRole} · {getCategoryName(service.categoryId)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-950">
            {lineItem?.totalDurationCostInr !== null && lineItem !== undefined
              ? formatInrAmount(lineItem.totalDurationCostInr)
              : 'Unpriced'}
          </span>

          {!config.isMandatory && (
            <button
              type="button"
              onClick={() => {
                onRemove(service.id);
              }}
              aria-label={`Remove optional service ${service.name}`}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-900"
            >
              <CloseIcon className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          )}
        </div>
      </div>

      {config.isMandatory && config.mandatoryReason && (
        <p className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-3 py-1.5 text-xs text-emerald-950">
          <strong className="font-semibold">Mandatory rule: </strong>
          {config.mandatoryReason}
        </p>
      )}

      {/* Configurable service parameters (only rendered where supported by schema) */}
      <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
        {service.deliveryModes.length > 1 ? (
          <div>
            <label
              htmlFor={`delivery-${service.id}`}
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            >
              Delivery mode
            </label>
            <select
              id={`delivery-${service.id}`}
              value={config.deliveryMode}
              onChange={(event) => {
                const val = event.target.value;
                if (isValidDeliveryMode(val)) {
                  onUpdate(service.id, { deliveryMode: val });
                }
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
            >
              {service.deliveryModes.map((mode) => (
                <option key={mode} value={mode}>
                  {getDeliveryModeLabel(mode)}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div>
            <p className="mb-1 text-[11px] font-semibold text-slate-700">Delivery mode</p>
            <p className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700">
              {getDeliveryModeLabel(config.deliveryMode)}
            </p>
          </div>
        )}

        <div>
          <label
            htmlFor={`cadence-${service.id}`}
            className="mb-1 block text-[11px] font-semibold text-slate-700"
          >
            Service cadence
          </label>
          <select
            id={`cadence-${service.id}`}
            value={config.cadence}
            onChange={(event) => {
              const val = event.target.value;
              if (isValidScheduleCadence(val)) {
                onUpdate(service.id, { cadence: val });
              }
            }}
            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
          >
            {CADENCE_OPTIONS.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {rule?.supportsParticipationConfig && (
          <div>
            <label
              htmlFor={`participation-${service.id}`}
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            >
              Coverage / participation (%)
            </label>
            <input
              id={`participation-${service.id}`}
              type="number"
              min={MIN_PARTICIPATION_PERCENT}
              max={MAX_PARTICIPATION_PERCENT}
              step={5}
              value={config.participationPercent}
              aria-invalid={Boolean(participationError)}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                onUpdate(service.id, {
                  participationPercent: Number.isNaN(parsed) ? 0 : Math.round(parsed),
                });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
            />
            {participationError && (
              <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
                {participationError}
              </p>
            )}
          </div>
        )}

        {rule?.supportsQuantityConfig && (
          <div>
            <label
              htmlFor={`quantity-${service.id}`}
              className="mb-1 block text-[11px] font-semibold text-slate-700"
            >
              Sessions / events in cycle
            </label>
            <input
              id={`quantity-${service.id}`}
              type="number"
              min={MIN_SERVICE_QUANTITY}
              max={MAX_SERVICE_QUANTITY}
              step={1}
              value={config.quantity}
              aria-invalid={Boolean(quantityError)}
              onChange={(event) => {
                const parsed = Number(event.target.value);
                onUpdate(service.id, {
                  quantity: Number.isNaN(parsed) ? 0 : Math.round(parsed),
                });
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
            />
            {quantityError && (
              <p role="alert" className="mt-1 text-[11px] font-semibold text-red-700">
                {quantityError}
              </p>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

interface CustomisationServiceListProps {
  readonly services: readonly CustomisedServiceConfig[];
  readonly lineItems: readonly ServiceCostLineItem[];
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly removedTemplateOptionals: readonly CatalogueService[];
  readonly availableCatalogueAddons: readonly CatalogueService[];
  readonly onUpdateService: (serviceId: string, patch: ServiceConfigPatch) => void;
  readonly onRemoveOptional: (serviceId: string) => void;
  readonly onAddCatalogueService: (serviceId: string) => void;
  readonly onInspectService: (serviceId: string) => void;
}

export function CustomisationServiceList({
  services,
  lineItems,
  fieldErrors,
  removedTemplateOptionals,
  availableCatalogueAddons,
  onUpdateService,
  onRemoveOptional,
  onAddCatalogueService,
  onInspectService,
}: CustomisationServiceListProps) {
  const [selectedAddonId, setSelectedAddonId] = useState('');
  const serviceMap = new Map(CATALOGUE_SERVICES.map((s) => [s.id, s]));
  const lineItemMap = new Map(lineItems.map((item) => [item.serviceId, item]));

  const coreServices = services.filter((s) => s.isMandatory);
  const optionalServices = services.filter((s) => !s.isMandatory);

  const handleAddSelected = () => {
    if (!selectedAddonId) {
      return;
    }
    onAddCatalogueService(selectedAddonId);
    setSelectedAddonId('');
  };

  return (
    <div className="space-y-6">
      {/* Mandatory Core Services */}
      <section aria-labelledby="core-services-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="core-services-heading"
            className="text-sm font-bold tracking-wide text-slate-800 uppercase"
          >
            Core Programme Services ({coreServices.length})
          </h2>
          <span className="text-xs text-slate-600">
            Mandatory anchor services cannot be removed
          </span>
        </div>

        <ul className="space-y-3">
          {coreServices.map((config) => {
            const service = serviceMap.get(config.serviceId);
            if (!service) {
              return null;
            }
            return (
              <ServiceConfigRow
                key={config.serviceId}
                config={config}
                service={service}
                lineItem={lineItemMap.get(config.serviceId)}
                fieldErrors={fieldErrors}
                onUpdate={onUpdateService}
                onRemove={onRemoveOptional}
                onInspectService={onInspectService}
              />
            );
          })}
        </ul>
      </section>

      {/* Optional & Added Services */}
      <section aria-labelledby="optional-services-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="optional-services-heading"
            className="text-sm font-bold tracking-wide text-slate-800 uppercase"
          >
            Optional &amp; Catalogue Add-On Services ({optionalServices.length})
          </h2>
          <span className="text-xs text-slate-600">
            Add, remove, or adjust supported parameters
          </span>
        </div>

        {optionalServices.length === 0 ? (
          <Card className="border-slate-200 bg-slate-50/70 p-5 text-center text-xs text-slate-600">
            No optional services currently included. Re-add a template optional service or
            select an eligible service from the Wellness Catalogue below.
          </Card>
        ) : (
          <ul className="space-y-3">
            {optionalServices.map((config) => {
              const service = serviceMap.get(config.serviceId);
              if (!service) {
                return null;
              }
              return (
                <ServiceConfigRow
                  key={config.serviceId}
                  config={config}
                  service={service}
                  lineItem={lineItemMap.get(config.serviceId)}
                  fieldErrors={fieldErrors}
                  onUpdate={onUpdateService}
                  onRemove={onRemoveOptional}
                  onInspectService={onInspectService}
                />
              );
            })}
          </ul>
        )}

        {/* Quick Restore Removed Template Optional Services */}
        {removedTemplateOptionals.length > 0 && (
          <Card className="space-y-2.5 border-slate-200 bg-slate-50/60 p-4">
            <p className="text-xs font-bold text-slate-800">
              Removed Template Optional Services (Click to Restore)
            </p>
            <div className="flex flex-wrap gap-2">
              {removedTemplateOptionals.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => {
                    onAddCatalogueService(svc.id);
                  }}
                  className="rounded-lg border border-emerald-700/30 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-50"
                >
                  + Restore {svc.name}
                </button>
              ))}
            </div>
          </Card>
        )}

        {/* Add Eligible Service from Phase 6 Wellness Catalogue */}
        <Card className="space-y-3 border-emerald-200/80 bg-emerald-50/30 p-4">
          <div className="space-y-0.5">
            <h3 className="text-xs font-bold tracking-wide text-emerald-950 uppercase">
              Add Optional Service from Wellness Catalogue
            </h3>
            <p className="text-xs text-slate-600">
              Choose from {availableCatalogueAddons.length} active Phase 6 Catalogue
              service{availableCatalogueAddons.length === 1 ? '' : 's'} not yet included
              in this package.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="add-catalogue-service" className="sr-only">
              Select a catalogue service to add
            </label>
            <select
              id="add-catalogue-service"
              value={selectedAddonId}
              onChange={(event) => {
                setSelectedAddonId(event.target.value);
              }}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-700 focus:outline-hidden"
            >
              <option value="">Select an active Wellness Catalogue service...</option>
              {availableCatalogueAddons.map((service) => (
                <option key={service.id} value={service.id}>
                  {service.name} ({getCategoryName(service.categoryId)})
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!selectedAddonId}
              onClick={handleAddSelected}
              className="rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600"
            >
              Add to Package
            </button>
          </div>
        </Card>
      </section>
    </div>
  );
}
