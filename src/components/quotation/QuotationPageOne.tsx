import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type { QuotationPresentation, QuotationSnapshot } from '../../types/quotation';
import { BrandMark } from '../BrandMark';

interface QuotationPageOneProps {
  readonly appName: string;
  readonly snapshot: QuotationSnapshot;
  readonly presentation: QuotationPresentation;
}

export function QuotationPageOne({
  appName,
  snapshot,
  presentation,
}: QuotationPageOneProps) {
  const { corporate, benefitGroups, investment } = snapshot;

  return (
    <article
      aria-label="Quotation Page 1: Corporate Wellness Programme Quote"
      className="quotation-page flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      <div className="space-y-5 print:space-y-3.5">
        {/* Top Brand & Quotation Metadata Header */}
        <header className="flex flex-col gap-3 border-b-2 border-emerald-800 pb-4 sm:flex-row sm:items-start sm:justify-between print:flex-row print:pb-3">
          <div className="flex items-start gap-3">
            <BrandMark className="h-10 w-10 shrink-0 print:h-9 print:w-9" />
            <div>
              <p className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                {appName} · Corporate Wellness Programme Quote
              </p>
              <h2 className="mt-0.5 text-lg font-bold tracking-tight text-slate-950 sm:text-xl print:text-lg">
                {presentation.programmeTitle}
              </h2>
              <p className="text-xs font-medium text-slate-700">
                Prepared for:{' '}
                <strong className="font-semibold text-slate-950">
                  {presentation.organisationDisplayName || corporate.organisationName}
                </strong>
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-x-4 gap-y-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] sm:text-right print:bg-white">
            <div>
              <dt className="font-semibold text-slate-500">Reference</dt>
              <dd className="font-mono font-bold text-slate-900">
                {snapshot.referenceCode}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Date</dt>
              <dd className="font-semibold text-slate-900">
                {snapshot.generatedDateLabel}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Version</dt>
              <dd className="font-semibold text-emerald-900">
                v{String(snapshot.version)}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-500">Pricing Basis</dt>
              <dd className="font-semibold text-amber-900">Indicative Only</dd>
            </div>
          </dl>
        </header>

        {/* Corporate Details Strip */}
        <section aria-labelledby="q-p1-corporate">
          <h3
            id="q-p1-corporate"
            className="mb-2 text-[11px] font-bold tracking-wider text-emerald-900 uppercase"
          >
            Corporate Details
          </h3>
          <dl className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs sm:grid-cols-3 print:grid-cols-3 print:gap-2 print:p-2.5">
            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Organisation</dt>
              <dd className="font-semibold text-slate-950">
                {presentation.organisationDisplayName || corporate.organisationName}
              </dd>
            </div>

            {presentation.industryDisplay && (
              <div>
                <dt className="text-[11px] font-semibold text-slate-500">Industry</dt>
                <dd className="font-semibold text-slate-950">
                  {presentation.industryDisplay}
                </dd>
              </div>
            )}

            <div>
              <dt className="text-[11px] font-semibold text-slate-500">Group Location</dt>
              <dd className="font-semibold text-slate-950">
                {presentation.locationDisplay || corporate.locationLabel}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold text-slate-500">
                Total Workforce
              </dt>
              <dd className="font-semibold text-slate-950">
                {corporate.totalEmployeeCount.toLocaleString('en-IN')} employees
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold text-slate-500">
                Covered Workforce
              </dt>
              <dd className="font-semibold text-emerald-950">
                {corporate.coveredEmployeeCount.toLocaleString('en-IN')} employees
                {corporate.unallocatedEmployeeCount > 0
                  ? ` (${corporate.unallocatedEmployeeCount.toLocaleString('en-IN')} unallocated)`
                  : ''}
              </dd>
            </div>

            <div>
              <dt className="text-[11px] font-semibold text-slate-500">
                Programme Duration
              </dt>
              <dd className="font-semibold text-slate-950">{corporate.durationLabel}</dd>
            </div>

            <div className="col-span-2 sm:col-span-3 print:col-span-3">
              <dt className="text-[11px] font-semibold text-slate-500">
                Selected Package Structure
              </dt>
              <dd className="font-semibold text-slate-950">
                {corporate.programmeTypeLabel}
              </dd>
            </div>
          </dl>
        </section>

        {/* Concise Programme Summary */}
        <section aria-labelledby="q-p1-summary" className="space-y-1.5">
          <h3
            id="q-p1-summary"
            className="text-[11px] font-bold tracking-wider text-emerald-900 uppercase"
          >
            Programme Summary
          </h3>
          <p className="text-xs leading-relaxed text-slate-800 sm:text-[13px] print:text-[11px]">
            {presentation.executiveSummary}
          </p>
        </section>

        {/* Key Wellness Benefits at a Glance */}
        <section aria-labelledby="q-p1-benefits" className="space-y-2">
          <h3
            id="q-p1-benefits"
            className="text-[11px] font-bold tracking-wider text-emerald-900 uppercase"
          >
            Key Wellness Benefits Included
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
            {benefitGroups.map((group) => (
              <div
                key={group.key}
                className="rounded-xl border border-slate-200 bg-white p-3 print:p-2"
              >
                <p className="border-b border-slate-100 pb-1 text-xs font-bold text-emerald-950">
                  {group.title}
                </p>
                <ul className="mt-1.5 space-y-1 text-[11px] leading-snug text-slate-700">
                  {group.items.map((item) => (
                    <li key={item.serviceId}>
                      <strong className="font-semibold text-slate-900">
                        {item.name}
                      </strong>{' '}
                      <span className="text-slate-500">({item.allocationTag})</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Prominent Programme Investment Block */}
        <section
          aria-labelledby="q-p1-investment"
          className="rounded-xl border-2 border-emerald-800/80 bg-emerald-50/40 p-4 print:p-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 pb-2">
            <h3
              id="q-p1-investment"
              className="text-xs font-bold tracking-wider text-emerald-950 uppercase"
            >
              Programme Investment (Indicative Estimate)
            </h3>
            <span className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-950">
              {investment.isEstimateComplete
                ? `${investment.durationLabel} Term`
                : `Partial Estimate · ${String(investment.unpricedServiceCount)} Unpriced`}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 print:grid-cols-4 print:gap-2">
            <div className="col-span-2 sm:col-span-1 print:col-span-1">
              <p className="text-[11px] font-semibold text-slate-600">
                {investment.isEstimateComplete
                  ? `Total Indicative Cost (${investment.durationLabel})`
                  : `Priced Subtotal (${investment.durationLabel})`}
              </p>
              <p className="mt-0.5 text-xl font-bold text-slate-950 print:text-lg">
                {formatInrAmount(investment.totalIndicativeCostInr)}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600">
                Per Covered Employee
              </p>
              <p className="mt-0.5 text-base font-bold text-emerald-950 print:text-sm">
                {investment.costPerCoveredEmployeeInr !== null
                  ? formatInrAmount(investment.costPerCoveredEmployeeInr)
                  : '—'}
              </p>
              <p className="text-[10px] text-slate-600">
                Across {investment.coveredEmployeeCount.toLocaleString('en-IN')} covered
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600">Est. Monthly</p>
              <p className="mt-0.5 text-base font-bold text-slate-950 print:text-sm">
                {formatInrAmount(investment.monthlyEstimateInr)}
              </p>
              <p className="text-[10px] text-slate-600">
                Annualised: {formatInrAmount(investment.annualisedEstimateInr)}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold text-slate-600">
                Included Services
              </p>
              <p className="mt-0.5 text-base font-bold text-slate-950 print:text-sm">
                {investment.pricedServiceCount} priced
                {investment.unpricedServiceCount > 0
                  ? ` · ${String(investment.unpricedServiceCount)} unpriced`
                  : ''}
              </p>
              {investment.costPerParticipatingEmployeeInr !== null && (
                <p className="text-[10px] text-slate-600">
                  ~{formatInrAmount(investment.costPerParticipatingEmployeeInr)}
                  /participant
                </p>
              )}
            </div>
          </div>

          {investment.layerBreakdown && (
            <p className="mt-2.5 border-t border-emerald-200/80 pt-2 text-[11px] text-slate-700">
              <strong className="font-semibold text-slate-900">
                Consolidated Layer Split:{' '}
              </strong>
              Corporate-Wide{' '}
              {formatInrAmount(investment.layerBreakdown.corporateWideCostInr)} +
              Tier-Specific{' '}
              {formatInrAmount(investment.layerBreakdown.tierSpecificCostInr)} +
              Segment-Specific{' '}
              {formatInrAmount(investment.layerBreakdown.segmentSpecificCostInr)} ={' '}
              <strong>{formatInrAmount(investment.totalIndicativeCostInr)}</strong> (zero
              double counting).
            </p>
          )}

          {!investment.isEstimateComplete && (
            <p className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-950">
              <strong>Partial Estimate Notice:</strong> Excludes unpriced custom-scoped
              service(s): {investment.unpricedServiceNames.join(', ')}.
            </p>
          )}
        </section>
      </div>

      {/* Page 1 Footer */}
      <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[10px] text-slate-500 print:mt-3">
        <span>
          {appName} · Ref {snapshot.referenceCode} · Indicative Estimate Only
        </span>
        <span className="font-semibold text-slate-700">Page 1 of 3</span>
      </footer>
    </article>
  );
}
