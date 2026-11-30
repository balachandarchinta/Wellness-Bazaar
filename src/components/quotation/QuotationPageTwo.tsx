import { Fragment } from 'react';
import { formatInrAmount } from '../../domain/pricing/pricingEngine';
import type { QuotationPresentation, QuotationSnapshot } from '../../types/quotation';

interface QuotationPageTwoProps {
  readonly appName: string;
  readonly snapshot: QuotationSnapshot;
  readonly presentation: QuotationPresentation;
}

export function QuotationPageTwo({
  appName,
  snapshot,
  presentation,
}: QuotationPageTwoProps) {
  const { corporate, serviceGroups, valueAddedServices, segmentBreakdown, sourceMode } =
    snapshot;

  return (
    <article
      aria-label="Quotation Page 2: Programme Details and Package Inclusions"
      className="quotation-page flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      <div className="space-y-4 print:space-y-1.5">
        {/* Compact Quote-Sheet Header */}
        <header className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-emerald-800 pb-2 print:pb-1">
          <div>
            <h2 className="text-base font-bold tracking-tight text-slate-950 print:text-xs">
              Programme Details &amp; Package Inclusions
            </h2>
            <p className="text-[11px] text-slate-600 print:text-[9px]">
              {presentation.organisationDisplayName || corporate.organisationName} ·{' '}
              {corporate.packageName} · {corporate.durationLabel}
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-emerald-900 print:text-[9px]">
            {snapshot.referenceCode}
          </span>
        </header>

        {/* Compact Workforce Segmentation Summary (ONLY when Phase 11 segmentation is active) */}
        {sourceMode === 'phase11_segmented' && segmentBreakdown.length > 0 && (
          <section
            aria-labelledby="q-p2-segments"
            className="space-y-1 print:space-y-0.5"
          >
            <h3
              id="q-p2-segments"
              className="text-[11px] font-bold tracking-wider text-emerald-900 uppercase print:text-[9px]"
            >
              Workforce Segments &amp; Benefit Tiers
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-left text-[11px] print:text-[9px] print:leading-tight">
                <thead>
                  <tr className="bg-emerald-50 text-emerald-950">
                    <th
                      scope="col"
                      className="border border-slate-300 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                    >
                      Segment
                    </th>
                    <th
                      scope="col"
                      className="border border-slate-300 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                    >
                      Benefit Tier
                    </th>
                    <th
                      scope="col"
                      className="border border-slate-300 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                    >
                      Employees
                    </th>
                    <th
                      scope="col"
                      className="border border-slate-300 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                    >
                      Effective Est. (Incl. Shared Share)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {segmentBreakdown.map((seg) => (
                    <tr key={seg.segmentId}>
                      <td className="border border-slate-300 px-2.5 py-1 font-semibold text-slate-900 print:px-1.5 print:py-0.5">
                        {seg.segmentName}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-slate-800 print:px-1.5 print:py-0.5">
                        {seg.tierName}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-slate-800 print:px-1.5 print:py-0.5">
                        {seg.employeeCount.toLocaleString('en-IN')} (
                        {String(seg.sharePercent)}
                        %)
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-slate-900 print:px-1.5 print:py-0.5">
                        {formatInrAmount(seg.effectiveCostInr)} (
                        {formatInrAmount(seg.costPerEmployeeInr)}/emp)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {corporate.unallocatedEmployeeCount > 0 && (
              <p className="text-[10px] font-medium text-amber-900 print:text-[8.5px]">
                Disclosure: {corporate.unallocatedEmployeeCount.toLocaleString('en-IN')}{' '}
                of {corporate.totalEmployeeCount.toLocaleString('en-IN')} employees are
                unallocated and excluded from coverage and indicative totals.
              </p>
            )}
          </section>
        )}

        {/* Main Package Inclusions Table (Primary focus of Page 2) */}
        <section aria-labelledby="q-p2-main-table">
          <h3 id="q-p2-main-table" className="sr-only">
            Package Services and Inclusions Table
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse border border-slate-300 text-left text-[11px] leading-snug print:text-[9px] print:leading-tight">
              <thead>
                <tr className="bg-emerald-800 text-white">
                  <th
                    scope="col"
                    className="w-10 border border-emerald-900 px-2 py-1.5 font-bold print:w-7 print:px-1 print:py-0.5"
                  >
                    S.No
                  </th>
                  <th
                    scope="col"
                    className="w-[24%] border border-emerald-900 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                  >
                    Service / Component
                  </th>
                  <th
                    scope="col"
                    className="w-[33%] border border-emerald-900 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                  >
                    Coverage / Details
                  </th>
                  <th
                    scope="col"
                    className="w-[14%] border border-emerald-900 px-2 py-1.5 font-bold print:px-1.5 print:py-0.5"
                  >
                    Type
                  </th>
                  <th
                    scope="col"
                    className="w-[24%] border border-emerald-900 px-2.5 py-1.5 font-bold print:px-1.5 print:py-0.5"
                  >
                    Inclusions &amp; Applicability
                  </th>
                </tr>
              </thead>
              <tbody>
                {serviceGroups.map((group) => (
                  <Fragment key={group.key}>
                    <tr className="bg-emerald-50/90">
                      <td
                        colSpan={5}
                        className="border border-slate-300 px-2.5 py-1 font-bold text-emerald-950 print:px-1.5 print:py-0.5"
                      >
                        {group.groupCode}. {group.title}
                      </td>
                    </tr>
                    {group.rows.map((row) => (
                      <tr key={row.serviceId} className="align-top">
                        <td className="border border-slate-300 px-2 py-1.5 text-center font-semibold text-slate-700 print:px-1 print:py-0.5">
                          {String(row.serialNumber)}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5 print:px-1.5 print:py-0.5">
                          <span className="font-semibold text-slate-950">
                            {row.serviceName}
                          </span>
                          {row.isUnpriced && (
                            <span className="mt-0.5 block text-[10px] font-semibold text-amber-900 print:text-[8px]">
                              (Unpriced — custom scoped)
                            </span>
                          )}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5 text-slate-800 print:px-1.5 print:py-0.5">
                          {row.coverageDetails}
                          <span className="mt-0.5 block text-[10px] text-slate-600 print:text-[8px]">
                            Eligibility: {row.eligibilityNote}
                          </span>
                        </td>
                        <td className="border border-slate-300 px-2 py-1.5 font-semibold text-slate-800 print:px-1.5 print:py-0.5">
                          {row.typeLabel}
                        </td>
                        <td className="border border-slate-300 px-2.5 py-1.5 text-slate-800 print:px-1.5 print:py-0.5">
                          <span>{row.inclusionsLabel}</span>
                          <span className="mt-0.5 block text-[10px] font-medium text-emerald-900 print:text-[8px]">
                            Scope: {row.allocationScopeLabel}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Value-Added Services (ONLY rendered when actually present in configured package) */}
        {valueAddedServices.length > 0 && (
          <section aria-labelledby="q-p2-vas" className="space-y-1 print:space-y-0.5">
            <h3
              id="q-p2-vas"
              className="text-[11px] font-bold tracking-wider text-emerald-900 uppercase print:text-[9px]"
            >
              Value-Added Engagement Services Included
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-slate-300 text-left text-[11px] print:text-[9px] print:leading-tight">
                <tbody>
                  {valueAddedServices.map((vas) => (
                    <tr key={vas.serviceId} className="align-top">
                      <td className="w-10 border border-slate-300 px-2 py-1 text-center font-semibold text-slate-700 print:w-7 print:px-1 print:py-0.5">
                        V{String(vas.serialNumber)}
                      </td>
                      <td className="w-[26%] border border-slate-300 px-2.5 py-1 font-semibold text-slate-950 print:px-1.5 print:py-0.5">
                        {vas.serviceName}
                      </td>
                      <td className="border border-slate-300 px-2.5 py-1 text-slate-800 print:px-1.5 print:py-0.5">
                        {vas.coverageDetails}
                      </td>
                      <td className="w-[24%] border border-slate-300 px-2.5 py-1 text-slate-700 print:px-1.5 print:py-0.5">
                        {vas.frequencyLabel} · {vas.allocationScopeLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Compact Key Assumptions & Important Exclusions at bottom of Page 2 */}
        <section className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-2.5 sm:grid-cols-2 print:grid-cols-2 print:gap-2 print:pt-1.5">
          <div>
            <h3 className="text-[11px] font-bold tracking-wider text-slate-800 uppercase print:text-[9px]">
              Key Assumptions
            </h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10px] leading-snug text-slate-700 print:mt-0.5 print:text-[8.5px] print:leading-tight">
              {presentation.assumptions.map((item, idx) => (
                <li key={`assumption-${String(idx)}`}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold tracking-wider text-slate-800 uppercase print:text-[9px]">
              Important Exclusions
            </h3>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[10px] leading-snug text-slate-700 print:mt-0.5 print:text-[8.5px] print:leading-tight">
              {presentation.exclusions.map((item, idx) => (
                <li key={`exclusion-${String(idx)}`}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* Page 2 Footer */}
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-[10px] text-slate-500 print:mt-1.5 print:pt-1 print:text-[9px]">
        <span>
          {appName} · Ref {snapshot.referenceCode} · Package Inclusions Sheet
        </span>
        <span className="font-semibold text-slate-700">Page 2 of 3</span>
      </footer>
    </article>
  );
}
