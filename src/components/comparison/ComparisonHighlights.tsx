import type { PackageComparisonModel } from '../../types/comparison';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

interface ComparisonHighlightsProps {
  readonly comparison: PackageComparisonModel;
}

export function ComparisonHighlights({ comparison }: ComparisonHighlightsProps) {
  const { overlaps, differences, unassessedSummary } = comparison;

  return (
    <section aria-labelledby="comparison-highlights-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="comparison-highlights-heading"
          className="text-sm font-bold tracking-wide text-slate-700 uppercase"
        >
          Trade-Offs, Overlaps &amp; Key Differences
        </h2>
        <span className="text-xs text-slate-600">
          Comparison-derived observations clearly separated from recommendation facts
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Meaningful Differences */}
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-950">
              Where Programmes Meaningfully Differ
            </h3>
            <StatusBadge
              label="Comparison Observation"
              tone="emerald"
              className="px-2.5 py-0.5 text-[11px]"
            />
          </div>

          {differences.length > 0 ? (
            <ul className="space-y-2.5">
              {differences.map((diff) => (
                <li
                  key={diff.id}
                  className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-800"
                >
                  <strong className="font-semibold text-slate-950">
                    {diff.dimension}:{' '}
                  </strong>
                  {diff.observation}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs leading-relaxed text-slate-600">
              Selected programmes share very similar evaluation metrics across assessed
              dimensions. Review individual core and optional services below for
              structural details.
            </p>
          )}
        </Card>

        {/* Areas of Overlap */}
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-950">
              Areas of Overlap Across Selection
            </h3>
            <StatusBadge
              label="Shared Capabilities"
              tone="slate"
              className="px-2.5 py-0.5 text-[11px]"
            />
          </div>

          <dl className="space-y-2.5 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <dt className="font-semibold text-slate-900">Shared Catalogue Services</dt>
              <dd className="mt-1 text-slate-700">
                {overlaps.sharedServices.length > 0
                  ? overlaps.sharedServices.join(', ')
                  : 'No single catalogue service appears in all selected programmes.'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <dt className="font-semibold text-slate-900">Shared Matched Objectives</dt>
              <dd className="mt-1 text-slate-700">
                {overlaps.sharedObjectives.length > 0
                  ? overlaps.sharedObjectives.join(', ')
                  : 'Selected programmes address distinct corporate wellness objectives.'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <dt className="font-semibold text-slate-900">Shared Wellness Categories</dt>
              <dd className="mt-1 text-slate-700">
                {overlaps.sharedCategories.length > 0
                  ? overlaps.sharedCategories.join(', ')
                  : 'No overlapping service categories across every selected programme.'}
              </dd>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <dt className="font-semibold text-slate-900">Shared Delivery Modes</dt>
              <dd className="mt-1 text-slate-700">
                {overlaps.sharedDeliveryModes.length > 0
                  ? overlaps.sharedDeliveryModes.join(', ')
                  : 'Delivery channels vary across the selected programmes.'}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Unassessed & Missing Data Callout */}
      {unassessedSummary.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/60 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-amber-950">
              Unassessed &amp; Missing Information
            </h3>
            <StatusBadge
              label="Transparent Disclosure"
              tone="amber"
              className="px-2.5 py-0.5 text-[11px]"
            />
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-amber-950">
            {unassessedSummary.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}
