import type { CatalogueContextSnapshot } from '../../types/catalogue';
import { Card } from '../Card';
import { StatusBadge } from '../StatusBadge';

interface CatalogueContextBannerProps {
  readonly context: CatalogueContextSnapshot;
  readonly note?: string;
}

const DEFAULT_CONTEXT_NOTE =
  'Your confirmed assessment and needs profile are displayed here for reference only. Phase 6 does not automatically score services, make clinical suitability claims, or alter your confirmed assessment or scenario inputs.';

export function CatalogueContextBanner({
  context,
  note = DEFAULT_CONTEXT_NOTE,
}: CatalogueContextBannerProps) {
  return (
    <Card
      as="section"
      className="border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-white p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <p className="text-xs font-semibold tracking-wider text-emerald-800 uppercase">
            Confirmed Corporate Wellness Context
          </p>
          <h2 className="text-base font-bold text-slate-950 sm:text-lg">
            {context.organisationLabel}
          </h2>
        </div>
        <StatusBadge label="Reference Context Only" tone="emerald" />
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">Workforce</dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-950">
            {context.workforceSizeLabel}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Budget &amp; Duration
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-950">
            {context.budgetLabel} · {context.durationLabel}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Primary Priorities
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-950">
            {context.primaryPriorities.length > 0
              ? context.primaryPriorities.join(', ')
              : 'No high priorities classified yet'}
          </dd>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Existing Programmes
          </dt>
          <dd className="mt-0.5 text-sm font-semibold text-slate-950">
            {context.existingProgrammesSummary}
          </dd>
        </div>
      </dl>

      {context.objectives.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs text-slate-700">
          <span className="font-semibold text-slate-800">Selected objectives:</span>
          {context.objectives.map((objective) => (
            <span
              key={objective}
              className="rounded-full border border-emerald-200 bg-emerald-50/70 px-2.5 py-0.5 font-medium text-emerald-950"
            >
              {objective}
            </span>
          ))}
        </div>
      )}

      <p className="mt-3 text-xs leading-relaxed text-slate-600">{note}</p>
    </Card>
  );
}
