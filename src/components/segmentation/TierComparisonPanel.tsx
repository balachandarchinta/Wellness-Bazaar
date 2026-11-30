import { useState } from 'react';
import { getDeliveryModeLabel } from '../../domain/catalogue/catalogueEngine';
import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type {
  TierComparisonCellStatus,
  TierComparisonSummary,
} from '../../types/segmentation';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

const CELL_STATUS_META: Readonly<
  Record<TierComparisonCellStatus, { readonly label: string; readonly className: string }>
> = {
  corporate_wide: {
    label: 'Corporate-Wide',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  },
  included: {
    label: 'Tier Included',
    className: 'border-teal-200 bg-teal-50 text-teal-950',
  },
  optional: {
    label: 'Optional',
    className: 'border-amber-200 bg-amber-50 text-amber-950',
  },
  not_included: {
    label: 'Not included',
    className: 'border-slate-200 bg-slate-50 text-slate-500',
  },
};

interface TierComparisonPanelProps {
  readonly comparison: TierComparisonSummary;
  readonly onInspectService: (serviceId: string) => void;
}

export function TierComparisonPanel({
  comparison,
  onInspectService,
}: TierComparisonPanelProps) {
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const visibleRows = differencesOnly
    ? comparison.serviceRows.filter((row) => row.hasDifference)
    : comparison.serviceRows;

  return (
    <section aria-labelledby="tier-comparison-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="tier-comparison-heading" className="text-base font-bold text-slate-950">
            Benefit Tier Comparison ({comparison.tiers.length} Tiers)
          </h2>
          <p className="text-xs text-slate-600">
            Compare included services, optional benefits, delivery compatibility, coverage
            assumptions, and indicative cost per employee across tiers.
          </p>
        </div>

        <button
          type="button"
          aria-pressed={differencesOnly}
          onClick={() => {
            setDifferencesOnly((prev) => !prev);
          }}
          className={cn(
            'rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors',
            differencesOnly
              ? 'border-emerald-700 bg-emerald-800 text-white'
              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
          )}
        >
          {differencesOnly ? 'Showing Differences Only' : 'Highlight Differences Only'}
        </button>
      </div>

      {/* Overlaps vs Differentiating Services Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Card className="space-y-1.5 border-slate-200 bg-white p-4">
          <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
            Shared Across All Tiers ({comparison.sharedServiceNames.length})
          </h3>
          {comparison.sharedServiceNames.length === 0 ? (
            <p className="text-xs text-slate-600">
              No services are shared identically across every tier.
            </p>
          ) : (
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-slate-700">
              {comparison.sharedServiceNames.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="space-y-1.5 border-emerald-200 bg-emerald-50/30 p-4">
          <h3 className="text-xs font-bold tracking-wide text-emerald-950 uppercase">
            Key Differentiating Services ({comparison.differentiatingServiceNames.length})
          </h3>
          {comparison.differentiatingServiceNames.length === 0 ? (
            <p className="text-xs text-slate-600">
              All configured tiers currently carry the same service composition.
            </p>
          ) : (
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-slate-800">
              {comparison.differentiatingServiceNames.map((name) => (
                <li key={name}>{name}</li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Tier KPI Cards (Responsive grid instead of wide cramped table) */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {comparison.tiers.map((tier) => (
          <Card key={tier.tierId} className="space-y-2.5 border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <h3 className="text-sm font-bold text-slate-950">{tier.tierName}</h3>
              <StatusBadge
                label={`${String(tier.shareOfWorkforcePercent)}% workforce`}
                tone="slate"
                className="px-2 py-0.5 text-[10px]"
              />
            </div>

            <p className="text-xs leading-relaxed text-slate-600">{tier.description}</p>

            <dl className="space-y-1 border-t border-slate-100 pt-2 text-xs">
              <div className="flex justify-between">
                <dt className="text-slate-600">Est. Cost / Employee</dt>
                <dd className="font-bold text-emerald-950">
                  {formatInrAmount(tier.benchmarkCostPerEmployeeInr)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Assigned Employees</dt>
                <dd className="font-semibold text-slate-900">
                  {tier.assignedEmployeeCount.toLocaleString('en-IN')}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Included / Optional</dt>
                <dd className="font-semibold text-slate-900">
                  {tier.includedServiceIds.length} incl. ·{' '}
                  {tier.optionalServiceIds.length} opt.
                </dd>
              </div>
              <div>
                <dt className="text-slate-600">Delivery Modes</dt>
                <dd className="mt-0.5 text-[11px] font-medium text-slate-800">
                  {tier.effectiveDeliveryModes.length > 0
                    ? tier.effectiveDeliveryModes
                        .map((m) => getDeliveryModeLabel(m))
                        .join(', ')
                    : '—'}
                </dd>
              </div>
              {tier.coverageAssumptions.length > 0 && (
                <div>
                  <dt className="text-slate-600">Voluntary Uptake Assumptions</dt>
                  <dd className="mt-0.5 text-[11px] text-slate-700">
                    {tier.coverageAssumptions.join(' · ')}
                  </dd>
                </div>
              )}
            </dl>
          </Card>
        ))}
      </div>

      {/* Service-by-Tier Comparison Matrix (Scroll-safe on narrow viewports) */}
      <Card className="overflow-hidden border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th scope="col" className="px-4 py-3 font-bold text-slate-800">
                  Catalogue Service
                </th>
                {comparison.tiers.map((tier) => (
                  <th
                    key={tier.tierId}
                    scope="col"
                    className="px-3 py-3 font-bold text-slate-800"
                  >
                    {tier.tierName}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visibleRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={comparison.tiers.length + 1}
                    className="px-4 py-6 text-center text-slate-600"
                  >
                    No differences detected across the currently configured tiers.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr
                    key={row.serviceId}
                    className={row.hasDifference ? 'bg-emerald-50/20' : undefined}
                  >
                    <th scope="row" className="px-4 py-2.5 font-medium text-slate-900">
                      <button
                        type="button"
                        onClick={() => {
                          onInspectService(row.serviceId);
                        }}
                        className="text-left font-semibold text-emerald-950 underline decoration-emerald-700/40 underline-offset-2 hover:text-emerald-800"
                      >
                        {row.serviceName}
                      </button>
                      <p className="text-[11px] font-normal text-slate-500">
                        {row.categoryName}
                      </p>
                    </th>
                    {comparison.tiers.map((tier) => {
                      const status = row.statusByTierId[tier.tierId] ?? 'not_included';
                      const meta = CELL_STATUS_META[status];
                      return (
                        <td
                          key={`${row.serviceId}-${tier.tierId}`}
                          className="px-3 py-2.5"
                        >
                          <span
                            className={cn(
                              'inline-flex rounded-md border px-2 py-0.5 text-[11px] font-semibold',
                              meta.className,
                            )}
                          >
                            {meta.label}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-2.5 text-xs text-amber-950">
        {comparison.disclaimer}
      </p>
    </section>
  );
}
