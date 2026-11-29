import { TEMPLATE_CATEGORIES } from '../../data/programmeTemplates';
import type {
  TemplateCategoryId,
  TemplateSummaryMetrics,
} from '../../types/programmeTemplate';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';

interface TemplateOverviewProps {
  readonly summary: TemplateSummaryMetrics;
  readonly activeCategoryId: TemplateCategoryId | 'all';
  readonly onSelectCategory: (categoryId: TemplateCategoryId | 'all') => void;
}

export function TemplateOverview({
  summary,
  activeCategoryId,
  onSelectCategory,
}: TemplateOverviewProps) {
  const durationRangeLabel =
    summary.supportedDurations.length > 0
      ? summary.supportedDurations.map((months) => `${String(months)}m`).join(' · ')
      : '—';

  return (
    <section aria-labelledby="template-overview-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="template-overview-heading"
          className="text-sm font-bold tracking-wide text-slate-700 uppercase"
        >
          Template Overview
        </h2>
        <span className="text-xs font-medium text-slate-600">
          Predefined structures composed from Phase 6 catalogue services
        </span>
      </div>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Available Templates
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.totalActiveTemplates}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">Illustrative programme models</p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Programme Categories
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.categoriesWithTemplatesCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Of {summary.totalCategoriesCount} template domains
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Catalogue Services Used
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.totalUniqueCatalogueServicesReferenced}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Distinct verified service references
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Supported Durations
          </dt>
          <dd className="mt-1 text-xl font-bold text-slate-950">{durationRangeLabel}</dd>
          <p className="mt-0.5 text-xs text-slate-600">Configurable rollout horizons</p>
        </Card>
      </dl>

      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950">Browse by Category</h3>
          <span className="text-xs text-slate-600">
            Select a programme category to filter templates
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter templates by programme category"
          className="flex flex-wrap gap-2"
        >
          <button
            type="button"
            aria-pressed={activeCategoryId === 'all'}
            onClick={() => {
              onSelectCategory('all');
            }}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
              activeCategoryId === 'all'
                ? 'border-emerald-700 bg-emerald-800 text-white shadow-2xs'
                : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/60',
            )}
          >
            <span>All Templates</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[11px]',
                activeCategoryId === 'all'
                  ? 'bg-emerald-700 text-emerald-50'
                  : 'bg-slate-100 text-slate-700',
              )}
            >
              {summary.totalActiveTemplates}
            </span>
          </button>

          {TEMPLATE_CATEGORIES.map((category) => {
            const count = summary.categoryCounts[category.id] ?? 0;
            const isSelected = activeCategoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  onSelectCategory(isSelected ? 'all' : category.id);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors',
                  isSelected
                    ? 'border-emerald-700 bg-emerald-800 text-white shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/60',
                )}
              >
                <span>{category.shortName}</span>
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[11px]',
                    isSelected
                      ? 'bg-emerald-700 text-emerald-50'
                      : 'bg-slate-100 text-slate-700',
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </Card>
    </section>
  );
}
