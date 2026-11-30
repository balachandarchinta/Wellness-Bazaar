import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type {
  ConsolidatedSegmentationSummary,
  ServiceAllocationOrigin,
} from '../../types/segmentation';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

const ORIGIN_LABELS: Readonly<Record<ServiceAllocationOrigin, string>> = {
  corporate_wide: 'Corporate-Wide',
  tier_included: 'Tier Included',
  tier_optional: 'Tier Optional',
  segment_specific: 'Segment Specific',
  segment_optional: 'Segment Optional',
};

interface ConsolidatedCostPanelProps {
  readonly consolidated: ConsolidatedSegmentationSummary;
  readonly isValid: boolean;
}

export function ConsolidatedCostPanel({
  consolidated,
  isValid,
}: ConsolidatedCostPanelProps) {
  const deltaPrefix = consolidated.deltaVsPhase10Inr > 0 ? '+' : '';
  const deltaLabel =
    consolidated.deltaVsPhase10Inr === 0
      ? 'Matches Phase 10'
      : `${deltaPrefix}${formatInrAmount(consolidated.deltaVsPhase10Inr)}${consolidated.deltaVsPhase10Percent !== null ? ` (${deltaPrefix}${String(consolidated.deltaVsPhase10Percent)}%)` : ''}`;

  return (
    <div className="space-y-4">
      <Card
        as="section"
        className="space-y-4 border-emerald-200 bg-gradient-to-b from-emerald-50/60 via-white to-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">
            Consolidated Programme Estimate
          </h2>
          <StatusBadge
            label={
              consolidated.isEstimateComplete
                ? 'Illustrative Estimate'
                : 'Partial Estimate (Unpriced Items)'
            }
            tone={consolidated.isEstimateComplete ? 'emerald' : 'amber'}
            className="px-2.5 py-0.5 text-[11px]"
          />
        </div>

        {!isValid && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
          >
            Resolve allocation or configuration errors above to confirm consolidated
            programme estimates.
          </div>
        )}

        {!consolidated.isEstimateComplete && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950"
          >
            <p className="font-bold">
              Partial estimate: {consolidated.unpricedServiceCount} active service
              {consolidated.unpricedServiceCount === 1 ? '' : 's'} not priced
            </p>
            <p className="mt-1">
              Excluded from numeric total:{' '}
              <strong>{consolidated.unpricedServiceNames.join(', ')}</strong>. Do not
              treat this partial figure as a complete quotation.
            </p>
          </div>
        )}

        {/* Headline Consolidated Cost */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-4">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            {consolidated.isEstimateComplete
              ? `Consolidated Total (${String(consolidated.durationMonths)} Months)`
              : `Consolidated Priced Subtotal (${String(consolidated.durationMonths)} Months)`}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {formatInrAmount(consolidated.consolidatedTotalCostInr)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Covering {consolidated.allocatedEmployeeCount.toLocaleString('en-IN')}{' '}
            allocated of {consolidated.corporateWorkforceCount.toLocaleString('en-IN')}{' '}
            employees · {consolidated.pricedServiceCount} priced
            {consolidated.unpricedServiceCount > 0
              ? `, ${String(consolidated.unpricedServiceCount)} unpriced`
              : ''}
          </p>
        </div>

        {/* Key Per-Employee & Cadence Metrics */}
        <dl className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Est. Monthly</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {formatInrAmount(consolidated.estimatedMonthlyCostInr)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Est. Annualised</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {formatInrAmount(consolidated.estimatedAnnualCostInr)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Per Allocated Employee</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {consolidated.costPerAllocatedEmployeeInr !== null
                ? formatInrAmount(consolidated.costPerAllocatedEmployeeInr)
                : '—'}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Per Participating (Avg)</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {consolidated.costPerParticipatingEmployeeInr !== null
                ? formatInrAmount(consolidated.costPerParticipatingEmployeeInr)
                : 'Same as allocated'}
            </dd>
            {consolidated.averageParticipatingEmployees !== null && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                ~{consolidated.averageParticipatingEmployees.toLocaleString('en-IN')}{' '}
                participants
              </p>
            )}
          </div>
        </dl>

        {/* Zero-Double-Counting Layer Breakdown */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
          <p className="font-bold text-slate-900">
            Cost by Allocation Layer (Zero Double Counting)
          </p>
          <dl className="space-y-1.5">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Shared Corporate-Wide Services</dt>
              <dd className="font-semibold text-slate-950">
                {formatInrAmount(consolidated.corporateWideCostInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Tier-Specific Services</dt>
              <dd className="font-semibold text-slate-950">
                {formatInrAmount(consolidated.tierSpecificCostInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Segment-Specific Add-Ons</dt>
              <dd className="font-semibold text-slate-950">
                {formatInrAmount(consolidated.segmentSpecificCostInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-100 pt-1.5">
              <dt className="font-bold text-slate-900">Consolidated Total</dt>
              <dd className="font-bold text-emerald-950">
                {formatInrAmount(consolidated.consolidatedTotalCostInr)}
              </dd>
            </div>
          </dl>
        </div>

        {/* Journey Cost Comparison: Phase 8 vs Phase 10 vs Phase 11 */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
          <p className="font-bold text-slate-900">
            Programme Baseline Progression (Reference)
          </p>
          <dl className="space-y-1">
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Original Recommended (Phase 8)</dt>
              <dd className="font-medium text-slate-800">
                {formatInrAmount(consolidated.originalRecommendedCostInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-slate-600">Customised Corporate (Phase 10)</dt>
              <dd className="font-medium text-slate-800">
                {formatInrAmount(consolidated.phase10CustomisedCostInr)}
              </dd>
            </div>
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-1">
              <dt className="font-semibold text-slate-800">
                Delta vs. Phase 10 Customised
              </dt>
              <dd className="font-bold text-emerald-950">{deltaLabel}</dd>
            </div>
          </dl>
        </div>

        {/* Cost Contribution by Segment */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
          <p className="font-bold text-slate-900">Cost Contribution by Segment</p>
          <ul className="space-y-1.5">
            {consolidated.segmentSummaries.map((seg) => (
              <li
                key={seg.segmentId}
                className="flex flex-wrap items-center justify-between gap-1"
              >
                <span className="text-slate-700">
                  <strong className="font-semibold text-slate-900">
                    {seg.segmentName}
                  </strong>{' '}
                  ({seg.employeeCount.toLocaleString('en-IN')} · {seg.tierName})
                </span>
                <span className="font-semibold text-slate-950">
                  {formatInrAmount(seg.totalEffectiveCostInr)}{' '}
                  <span className="font-normal text-slate-500">
                    ({formatInrAmount(seg.effectiveCostPerEmployeeInr)}/emp)
                  </span>
                </span>
              </li>
            ))}
          </ul>
          <p className="text-[11px] text-slate-500">
            Segment effective totals include pro-rata share of shared corporate-wide
            services for clarity without double counting in the consolidated total.
          </p>
        </div>

        {/* Cost Contribution by Benefit Tier */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
          <p className="font-bold text-slate-900">Cost Contribution by Benefit Tier</p>
          <ul className="space-y-1.5">
            {consolidated.tierSummaries.map((tier) => (
              <li
                key={tier.tierId}
                className="flex flex-wrap items-center justify-between gap-1"
              >
                <span className="text-slate-700">
                  <strong className="font-semibold text-slate-900">
                    {tier.tierName}
                  </strong>{' '}
                  ({tier.assignedEmployeeCount.toLocaleString('en-IN')} emp ·{' '}
                  {String(tier.shareOfWorkforcePercent)}%)
                </span>
                <span className="font-semibold text-slate-950">
                  {formatInrAmount(tier.tierDirectCostInr)}{' '}
                  <span className="font-normal text-slate-500">
                    (bench {formatInrAmount(tier.benchmarkCostPerEmployeeInr)}/emp)
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Expandable Service-Level Cost Contributions */}
        <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
          <summary className="cursor-pointer font-bold text-emerald-900 hover:text-emerald-950">
            View service-level cost &amp; coverage breakdown (
            {consolidated.serviceContributions.length})
          </summary>

          <ul className="mt-3 space-y-2.5">
            {consolidated.serviceContributions.map((item) => (
              <li
                key={item.serviceId}
                className="space-y-1 rounded-lg border border-slate-200 bg-white p-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-950">{item.serviceName}</p>
                    <p className="text-[11px] text-slate-600">
                      {item.origins.map((o) => ORIGIN_LABELS[o]).join(' · ')} · Covers{' '}
                      {item.coveredEmployeeCount.toLocaleString('en-IN')} emp (
                      {String(item.coveragePercentOfWorkforce)}%)
                    </p>
                  </div>
                  <span className="font-bold text-slate-950">
                    {item.pricingStatus === 'priced'
                      ? `${formatInrAmount(item.totalCostInr)} (${String(item.shareOfConsolidatedCostPercent)}%)`
                      : 'Unpriced'}
                  </span>
                </div>
                {item.unpricedReason && (
                  <p className="text-[11px] text-amber-900">{item.unpricedReason}</p>
                )}
              </li>
            ))}
          </ul>
        </details>

        {/* Mandatory Illustrative Pricing Disclaimer */}
        <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
          {consolidated.disclaimer}
        </p>
      </Card>
    </div>
  );
}
