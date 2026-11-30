import type {
  ConsolidatedSegmentationSummary,
  SegmentationValidationResult,
} from '../../types/segmentation';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

interface WorkforceAllocationOverviewProps {
  readonly consolidated: ConsolidatedSegmentationSummary;
  readonly validation: SegmentationValidationResult;
}

const SEGMENT_BAR_COLORS = [
  'bg-emerald-700',
  'bg-teal-600',
  'bg-sky-600',
  'bg-indigo-600',
  'bg-amber-600',
  'bg-slate-600',
] as const;

export function WorkforceAllocationOverview({
  consolidated,
  validation,
}: WorkforceAllocationOverviewProps) {
  const statusBadge =
    validation.workforceStatus === 'exact'
      ? { label: '100% Workforce Allocated', tone: 'emerald' as const }
      : validation.workforceStatus === 'over_allocated'
        ? {
            label: `Over-Allocated by ${validation.overAllocatedByCount.toLocaleString('en-IN')}`,
            tone: 'amber' as const,
          }
        : {
            label: `${validation.unallocatedEmployeeCount.toLocaleString('en-IN')} Unallocated`,
            tone: 'amber' as const,
          };

  return (
    <Card as="section" className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-950">
            Workforce Allocation &amp; Tier Coverage Overview
          </h2>
          <p className="text-xs text-slate-600">
            Corporate baseline workforce is preserved unchanged from Phase 3/Phase 10.
            Unallocated employees are never assumed to receive wellness coverage.
          </p>
        </div>
        <StatusBadge label={statusBadge.label} tone={statusBadge.tone} />
      </div>

      {/* Allocation KPI Grid */}
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
            Corporate Baseline
          </dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">
            {consolidated.corporateWorkforceCount.toLocaleString('en-IN')}
          </dd>
          <p className="text-[11px] text-slate-500">Unmodified Phase 3/10 count</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
            Allocated Employees
          </dt>
          <dd className="mt-1 text-lg font-bold text-emerald-950">
            {consolidated.allocatedEmployeeCount.toLocaleString('en-IN')}
          </dd>
          <p className="text-[11px] text-slate-500">
            {String(consolidated.allocatedPercentOfWorkforce)}% across{' '}
            {consolidated.segmentSummaries.length} segment
            {consolidated.segmentSummaries.length === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
            {validation.overAllocatedByCount > 0 ? 'Over-Allocated' : 'Unallocated'}
          </dt>
          <dd
            className={cn(
              'mt-1 text-lg font-bold',
              validation.overAllocatedByCount > 0
                ? 'text-red-800'
                : consolidated.unallocatedEmployeeCount > 0
                  ? 'text-amber-900'
                  : 'text-slate-900',
            )}
          >
            {validation.overAllocatedByCount > 0
              ? `+${validation.overAllocatedByCount.toLocaleString('en-IN')}`
              : consolidated.unallocatedEmployeeCount.toLocaleString('en-IN')}
          </dd>
          <p className="text-[11px] text-slate-500">
            {validation.overAllocatedByCount > 0
              ? 'Exceeds baseline headcount'
              : consolidated.unallocatedEmployeeCount > 0
                ? 'Excluded from coverage'
                : 'Fully reconciled'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <dt className="text-[11px] font-semibold tracking-wide text-slate-600 uppercase">
            Active Tiers
          </dt>
          <dd className="mt-1 text-lg font-bold text-slate-950">
            {consolidated.tierSummaries.length}
          </dd>
          <p className="text-[11px] text-slate-500">
            {consolidated.serviceContributions.length} unique service
            {consolidated.serviceContributions.length === 1 ? '' : 's'} allocated
          </p>
        </div>
      </dl>

      {/* Visual Segment Distribution Bar */}
      <div className="space-y-2">
        <div
          className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200"
          role="img"
          aria-label={`Workforce allocation: ${String(consolidated.allocatedPercentOfWorkforce)}% allocated across ${String(consolidated.segmentSummaries.length)} segments`}
        >
          {consolidated.segmentSummaries.map((seg, idx) => {
            const widthPct = Math.min(100, Math.max(0, seg.shareOfWorkforcePercent));
            const color = SEGMENT_BAR_COLORS[idx % SEGMENT_BAR_COLORS.length];
            return (
              <div
                key={seg.segmentId}
                style={{ width: `${String(widthPct)}%` }}
                className={cn(color, 'h-full border-r border-white/60 last:border-r-0')}
                title={`${seg.segmentName}: ${seg.employeeCount.toLocaleString('en-IN')} (${String(seg.shareOfWorkforcePercent)}%)`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-700">
          {consolidated.segmentSummaries.map((seg, idx) => {
            const color = SEGMENT_BAR_COLORS[idx % SEGMENT_BAR_COLORS.length];
            return (
              <span key={seg.segmentId} className="inline-flex items-center gap-1.5">
                <span className={cn('h-2.5 w-2.5 rounded-full', color)} />
                <strong className="font-semibold text-slate-900">
                  {seg.segmentName}
                </strong>
                <span>
                  {seg.employeeCount.toLocaleString('en-IN')} (
                  {String(seg.shareOfWorkforcePercent)}%) · {seg.tierName}
                </span>
              </span>
            );
          })}
          {consolidated.unallocatedEmployeeCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-amber-900">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
              <strong>Unallocated:</strong>{' '}
              {consolidated.unallocatedEmployeeCount.toLocaleString('en-IN')} (no implied
              coverage)
            </span>
          )}
        </div>
      </div>

      {/* Benefit Tier Distribution Pills */}
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
        <span className="font-semibold text-slate-600">Tier distribution:</span>
        {consolidated.tierSummaries.map((tier) => (
          <span
            key={tier.tierId}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-slate-800"
          >
            <strong className="font-semibold text-slate-950">{tier.tierName}</strong>:{' '}
            {tier.assignedEmployeeCount.toLocaleString('en-IN')} (
            {String(tier.shareOfWorkforcePercent)}%)
          </span>
        ))}
      </div>

      {/* Validation Errors & Warnings */}
      {validation.errors.length > 0 && (
        <div
          role="alert"
          className="space-y-1 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-950"
        >
          <p className="font-bold">Workforce or configuration issues to resolve:</p>
          <ul className="list-disc space-y-0.5 pl-4">
            {validation.errors.map((err) => (
              <li key={err}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {validation.warnings.length > 0 && (
        <div
          role="status"
          className="space-y-1 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950"
        >
          {validation.warnings.map((warn) => (
            <p key={warn}>{warn}</p>
          ))}
        </div>
      )}
    </Card>
  );
}
