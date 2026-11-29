import { CATALOGUE_CATEGORIES } from '../../data/catalogue';
import type { CatalogueCategoryId, CatalogueSummaryMetrics } from '../../types/catalogue';
import { cn } from '../../utils/classNames';
import { Card } from '../Card';

interface CatalogueOverviewProps {
  readonly summary: CatalogueSummaryMetrics;
  readonly activeCategoryId: CatalogueCategoryId | 'all';
  readonly onSelectCategory: (categoryId: CatalogueCategoryId | 'all') => void;
}

export function CatalogueOverview({
  summary,
  activeCategoryId,
  onSelectCategory,
}: CatalogueOverviewProps) {
  return (
    <section aria-labelledby="catalogue-overview-heading" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="catalogue-overview-heading"
          className="text-sm font-bold tracking-wide text-slate-700 uppercase"
        >
          Catalogue Overview
        </h2>
        <span className="text-xs font-medium text-slate-600">
          Illustrative corporate wellness reference dataset
        </span>
      </div>

      {/* Summary metrics grounded strictly in dataset */}
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Available Services
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.totalActiveServices}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">Active illustrative services</p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">Categories</dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.categoriesWithServicesCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Of {summary.totalCategoriesCount} structured domains
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Service Types
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.serviceTypesCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Consultations, OPD, coaching &amp; more
          </p>
        </Card>

        <Card className="p-4">
          <dt className="text-xs font-semibold text-slate-600 uppercase">
            Family-Eligible
          </dt>
          <dd className="mt-1 text-2xl font-bold text-slate-950">
            {summary.familyEligibleCount}
          </dd>
          <p className="mt-0.5 text-xs text-slate-600">
            Dependent or optional family coverage
          </p>
        </Card>
      </dl>

      {/* Interactive Category Overview Pills */}
      <Card className="p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-950">Browse by Category</h3>
          <span className="text-xs text-slate-600">
            Select a category to filter services
          </span>
        </div>

        <div
          role="group"
          aria-label="Filter catalogue by wellness category"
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
            <span>All Categories</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[11px]',
                activeCategoryId === 'all'
                  ? 'bg-emerald-700 text-emerald-50'
                  : 'bg-slate-100 text-slate-700',
              )}
            >
              {summary.totalActiveServices}
            </span>
          </button>

          {CATALOGUE_CATEGORIES.map((category) => {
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
