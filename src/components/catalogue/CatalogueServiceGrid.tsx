import {
  getCategoryName,
  getDeliveryModeLabel,
  getFamilyApplicabilityLabel,
  getServiceTypeLabel,
} from '../../domain/catalogue/catalogueEngine';
import type { CatalogueService } from '../../types/catalogue';
import { Card } from '../Card';
import { ArrowRightIcon, ResetIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface CatalogueServiceGridProps {
  readonly services: readonly CatalogueService[];
  readonly onSelectService: (serviceId: string) => void;
  readonly onResetFilters: () => void;
}

export function CatalogueServiceGrid({
  services,
  onSelectService,
  onResetFilters,
}: CatalogueServiceGridProps) {
  if (services.length === 0) {
    return (
      <Card as="section" className="border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto max-w-md space-y-3">
          <h3 className="text-lg font-bold text-slate-950">
            No matching wellness services found
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            No services in the illustrative catalogue match your current search term and
            selected filters. Try broadening your search or clearing one or more filters.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              <ResetIcon className="h-4 w-4" />
              <span>Reset all filters</span>
            </button>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <section aria-labelledby="catalogue-services-heading" className="space-y-4">
      <h2
        id="catalogue-services-heading"
        className="text-sm font-bold tracking-wide text-slate-700 uppercase"
      >
        Wellness Services ({services.length})
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {services.map((service) => (
          <Card
            key={service.id}
            as="article"
            className="flex h-full flex-col justify-between gap-4 p-5 transition-colors hover:border-emerald-300"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge
                  label={getCategoryName(service.categoryId)}
                  tone="emerald"
                  className="px-2.5 py-0.5 text-[11px]"
                />
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  Illustrative
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold leading-snug text-slate-950">
                  {service.name}
                </h3>
                <p className="text-xs font-medium text-emerald-800">
                  {service.subcategory}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-slate-700">
                {service.shortDescription}
              </p>

              {/* Delivery modes */}
              <div className="flex flex-wrap gap-1.5">
                {service.deliveryModes.map((mode) => (
                  <span
                    key={mode}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
                  >
                    {getDeliveryModeLabel(mode)}
                  </span>
                ))}
              </div>

              {/* Structured quick metadata */}
              <dl className="space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-700">Type:</dt>
                  <dd className="text-right text-slate-800">
                    {getServiceTypeLabel(service.serviceType)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="font-semibold text-slate-700">Family:</dt>
                  <dd className="text-right text-slate-800">
                    {getFamilyApplicabilityLabel(service.familyApplicability)}
                  </dd>
                </div>
                {service.indicativePrice && (
                  <div className="flex justify-between gap-2">
                    <dt className="font-semibold text-slate-700">Indicative:</dt>
                    <dd className="text-right font-semibold text-slate-900">
                      {service.indicativePrice.rangeLabel}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => {
                  onSelectService(service.id);
                }}
                aria-label={`View details for ${service.name}`}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-700/20 bg-emerald-50/80 px-4 py-2 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-800 hover:text-white"
              >
                <span>View details</span>
                <ArrowRightIcon className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
