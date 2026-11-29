import { getDeliveryModeLabel } from '../../domain/catalogue/catalogueEngine';
import {
  formatDurationLabel,
  getProgrammeTypeLabel,
  getTemplateCategoryName,
} from '../../domain/templates/templateEngine';
import type { ResolvedProgrammeTemplate } from '../../types/programmeTemplate';
import { Card } from '../Card';
import { ArrowRightIcon, ResetIcon } from '../Icons';
import { StatusBadge } from '../StatusBadge';

interface TemplateGridProps {
  readonly templates: readonly ResolvedProgrammeTemplate[];
  readonly onSelectTemplate: (templateId: string) => void;
  readonly onResetFilters: () => void;
}

export function TemplateGrid({
  templates,
  onSelectTemplate,
  onResetFilters,
}: TemplateGridProps) {
  if (templates.length === 0) {
    return (
      <Card as="section" className="border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto max-w-md space-y-3">
          <h3 className="text-lg font-bold text-slate-950">
            No matching programme templates found
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            No illustrative programme templates match your current search and filter
            criteria. Try clearing one or more filters to browse all available structures.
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
    <section aria-labelledby="templates-grid-heading" className="space-y-4">
      <h2
        id="templates-grid-heading"
        className="text-sm font-bold tracking-wide text-slate-700 uppercase"
      >
        Programme Templates ({templates.length})
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {templates.map((resolved) => {
          const { template, coreComponents, optionalComponents, resolvedComponents } =
            resolved;
          const primaryObjective = template.objectives[0] ?? '';

          return (
            <Card
              key={template.id}
              as="article"
              className="flex h-full flex-col justify-between gap-4 p-5 transition-colors hover:border-emerald-300 sm:p-6"
            >
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <StatusBadge
                    label={getTemplateCategoryName(template.categoryId)}
                    tone="emerald"
                    className="px-2.5 py-0.5 text-[11px]"
                  />
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    Illustrative
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-lg font-bold leading-snug text-slate-950">
                    {template.name}
                  </h3>
                  <p className="text-xs font-medium text-emerald-800">
                    {getProgrammeTypeLabel(template.programmeType)} · Default{' '}
                    {formatDurationLabel(template.defaultDurationMonths)}
                  </p>
                </div>

                <p className="text-sm leading-relaxed text-slate-700">
                  {template.shortDescription}
                </p>

                {primaryObjective && (
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 px-3.5 py-2.5 text-xs text-emerald-950">
                    <span className="font-semibold">Primary objective: </span>
                    {primaryObjective}
                  </div>
                )}

                {/* Composition counts */}
                <dl className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-center">
                  <div>
                    <dt className="text-[11px] font-semibold text-slate-600 uppercase">
                      Components
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-slate-950">
                      {resolvedComponents.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-slate-600 uppercase">
                      Core
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-emerald-900">
                      {coreComponents.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-semibold text-slate-600 uppercase">
                      Optional
                    </dt>
                    <dd className="mt-0.5 text-base font-bold text-slate-800">
                      {optionalComponents.length}
                    </dd>
                  </div>
                </dl>

                {/* Delivery mode summary & supported durations */}
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {template.deliveryModes.map((mode) => (
                      <span
                        key={mode}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700"
                      >
                        {getDeliveryModeLabel(mode)}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs text-slate-600">
                    <span className="font-semibold text-slate-700">
                      Supported durations:{' '}
                    </span>
                    {template.supportedDurations
                      .map((months) => formatDurationLabel(months))
                      .join(', ')}
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    onSelectTemplate(template.id);
                  }}
                  aria-label={`View template details for ${template.name}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-700/20 bg-emerald-50/80 px-4 py-2.5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-800 hover:text-white"
                >
                  <span>View template structure</span>
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
