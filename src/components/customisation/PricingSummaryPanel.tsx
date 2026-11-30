import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type { CostRecurrenceType, PackagePricingSummary } from '../../types/pricing';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

const RECURRENCE_LABELS: Readonly<Record<CostRecurrenceType, string>> = {
  monthly_recurring: 'Monthly recurring',
  annual_recurring: 'Annual recurring',
  one_time: 'One-time / event',
  utilisation_based: 'Assumed utilisation',
  unpriced: 'Unpriced',
};

interface PricingSummaryPanelProps {
  readonly pricing: PackagePricingSummary;
  readonly isValid: boolean;
}

export function PricingSummaryPanel({ pricing, isValid }: PricingSummaryPanelProps) {
  return (
    <div className="space-y-4">
      <Card
        as="section"
        className="space-y-4 border-emerald-200 bg-gradient-to-b from-emerald-50/60 via-white to-white p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-950">Estimated Programme Cost</h2>
          <StatusBadge
            label={
              pricing.isEstimateComplete
                ? 'Illustrative Estimate'
                : 'Partial Estimate (Unpriced Items)'
            }
            tone={pricing.isEstimateComplete ? 'emerald' : 'amber'}
            className="px-2.5 py-0.5 text-[11px]"
          />
        </div>

        {!isValid && (
          <div
            role="alert"
            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
          >
            Resolve validation issues in your customisation inputs to ensure accurate
            programme estimates.
          </div>
        )}

        {/* Incomplete Estimate Warning when unpriced services exist */}
        {!pricing.isEstimateComplete && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-950"
          >
            <p className="font-bold">
              Partial estimate: {pricing.unpricedServiceCount} included service
              {pricing.unpricedServiceCount === 1 ? '' : 's'} not priced
            </p>
            <p className="mt-1">
              Excluded from numeric total:{' '}
              <strong>{pricing.unpricedServiceNames.join(', ')}</strong>. Do not treat
              this partial figure as a complete package total.
            </p>
          </div>
        )}

        {/* Headline Cost Metrics */}
        <div className="rounded-2xl border border-emerald-200 bg-white p-4">
          <p className="text-xs font-semibold tracking-wide text-slate-600 uppercase">
            {pricing.isEstimateComplete
              ? `Estimated Total (${String(pricing.durationMonths)} Months)`
              : `Estimated Priced Subtotal (${String(pricing.durationMonths)} Months)`}
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {formatInrAmount(pricing.estimatedTotalProgrammeCostInr)}
          </p>
          <p className="mt-1 text-xs text-slate-600">
            Across {pricing.eligibleEmployeeCount.toLocaleString('en-IN')} eligible
            employee{pricing.eligibleEmployeeCount === 1 ? '' : 's'} ·{' '}
            {pricing.pricedServiceCount} priced
            {pricing.unpricedServiceCount > 0
              ? `, ${String(pricing.unpricedServiceCount)} unpriced`
              : ''}
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Est. Monthly</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {formatInrAmount(pricing.estimatedMonthlyCostInr)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Est. Annualised</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {formatInrAmount(pricing.estimatedAnnualCostInr)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Per Eligible Employee</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {formatInrAmount(pricing.costPerEligibleEmployeeInr)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <dt className="font-semibold text-slate-600">Per Participating (Avg)</dt>
            <dd className="mt-0.5 text-sm font-bold text-slate-950">
              {pricing.costPerParticipatingEmployeeInr !== null
                ? formatInrAmount(pricing.costPerParticipatingEmployeeInr)
                : 'Same as eligible (100%)'}
            </dd>
            {pricing.averageParticipatingEmployees !== null && (
              <p className="mt-0.5 text-[11px] text-slate-500">
                ~{pricing.averageParticipatingEmployees.toLocaleString('en-IN')} avg
                participants
              </p>
            )}
          </div>
        </dl>

        {/* Core vs Optional & Recurrence Split */}
        <div className="space-y-2 border-t border-slate-100 pt-3 text-xs">
          <div className="flex justify-between gap-2">
            <span className="font-medium text-slate-700">Core services subtotal</span>
            <span className="font-bold text-slate-950">
              {formatInrAmount(pricing.coreServicesTotalInr)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="font-medium text-slate-700">Optional services subtotal</span>
            <span className="font-bold text-emerald-900">
              {formatInrAmount(pricing.optionalServicesTotalInr)}
            </span>
          </div>
        </div>

        {/* Recurrence Breakdown */}
        <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
          <p className="font-bold tracking-wide text-slate-700 uppercase">
            Cost Composition by Basis
          </p>
          <dl className="space-y-1">
            {pricing.recurrenceTotals.monthlyRecurringInr > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">Monthly recurring</dt>
                <dd className="font-semibold text-slate-900">
                  {formatInrAmount(pricing.recurrenceTotals.monthlyRecurringInr)}
                </dd>
              </div>
            )}
            {pricing.recurrenceTotals.annualRecurringInr > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">Annual recurring (pro-rated)</dt>
                <dd className="font-semibold text-slate-900">
                  {formatInrAmount(pricing.recurrenceTotals.annualRecurringInr)}
                </dd>
              </div>
            )}
            {pricing.recurrenceTotals.oneTimeInr > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">One-time / event fees</dt>
                <dd className="font-semibold text-slate-900">
                  {formatInrAmount(pricing.recurrenceTotals.oneTimeInr)}
                </dd>
              </div>
            )}
            {pricing.recurrenceTotals.utilisationBasedInr > 0 && (
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">Assumed utilisation-based</dt>
                <dd className="font-semibold text-slate-900">
                  {formatInrAmount(pricing.recurrenceTotals.utilisationBasedInr)}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Category Breakdown */}
        {pricing.categoryBreakdown.length > 0 && (
          <div className="space-y-1.5 border-t border-slate-100 pt-3 text-xs">
            <p className="font-bold tracking-wide text-slate-700 uppercase">
              Breakdown by Wellness Category
            </p>
            <ul className="space-y-1">
              {pricing.categoryBreakdown.map((cat) => (
                <li
                  key={cat.categoryId}
                  className="flex items-center justify-between gap-2"
                >
                  <span className="text-slate-700">
                    {cat.categoryName}
                    {cat.unpricedServiceCount > 0 ? ' (+ unpriced)' : ''}
                  </span>
                  <span className="font-semibold text-slate-950">
                    {cat.pricedServiceCount > 0
                      ? `${formatInrAmount(cat.totalDurationCostInr)} (${String(cat.shareOfPricedTotalPercent)}%)`
                      : 'Unpriced'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Expandable Transparent Service-by-Service Pricing Breakdown */}
        <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
          <summary className="cursor-pointer font-bold text-emerald-900 hover:text-emerald-950">
            View service-level pricing breakdown &amp; assumptions (
            {pricing.lineItems.length})
          </summary>

          <ul className="mt-3 space-y-3">
            {pricing.lineItems.map((item) => (
              <li
                key={item.serviceId}
                className="space-y-1.5 rounded-lg border border-slate-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-950">{item.serviceName}</p>
                    <p className="text-[11px] text-slate-600">
                      {item.inclusionTier === 'core' ? 'Core' : 'Optional'} ·{' '}
                      {RECURRENCE_LABELS[item.recurrenceType]} · {item.unitLabel}
                    </p>
                  </div>
                  <span className="font-bold text-slate-950">
                    {item.totalDurationCostInr !== null
                      ? formatInrAmount(item.totalDurationCostInr)
                      : 'Unpriced'}
                  </span>
                </div>

                {item.pricingStatus === 'priced' ? (
                  <dl className="space-y-0.5 text-[11px] text-slate-700">
                    <div>
                      <dt className="inline font-semibold">Rate: </dt>
                      <dd className="inline">
                        {item.rateInr !== null ? formatInrAmount(item.rateInr) : '—'} (
                        {item.unitLabel})
                      </dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Quantity: </dt>
                      <dd className="inline">{item.quantityExplanation}</dd>
                    </div>
                    <div>
                      <dt className="inline font-semibold">Calculation: </dt>
                      <dd className="inline font-mono text-[11px] text-slate-800">
                        {item.calculationFormula}
                      </dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-[11px] text-amber-900">{item.unpricedReason}</p>
                )}

                {item.assumptions.length > 0 && (
                  <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-slate-600">
                    {item.assumptions.map((assumption) => (
                      <li key={assumption}>{assumption}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </details>

        {/* Mandatory Pricing Disclaimer */}
        <p className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950">
          {pricing.disclaimer}
        </p>
      </Card>
    </div>
  );
}
