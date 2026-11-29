import { DELIVERY_MODE_OPTIONS } from '../../data/catalogue';
import {
  DURATION_MONTH_OPTIONS,
  TEMPLATE_CATEGORIES,
} from '../../data/programmeTemplates';
import { CLASSIFICATION_LABELS } from '../../domain/recommendations/recommendationScoring';
import {
  isValidRecommendationClassification,
  MAX_RECOMMENDATION_SEARCH_LENGTH,
} from '../../domain/recommendations/recommendationValidation';
import {
  isValidDurationMonths,
  isValidTemplateCategoryId,
  isValidTemplateDeliveryMode,
} from '../../domain/templates/templateValidation';
import type { CatalogueDeliveryMode } from '../../types/catalogue';
import type {
  ProgrammeDurationMonths,
  TemplateCategoryId,
} from '../../types/programmeTemplate';
import type {
  RecommendationClassification,
  RecommendationFilterState,
} from '../../types/recommendation';
import { Card } from '../Card';
import { CloseIcon, ResetIcon, SearchIcon } from '../Icons';

interface SelectOption {
  readonly id: string;
  readonly label: string;
}

interface RecommendationFilterSelectProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly allLabel: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
}

function RecommendationFilterSelect({
  id,
  label,
  value,
  allLabel,
  options,
  onChange,
}: RecommendationFilterSelectProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-semibold text-slate-700">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 focus:outline-hidden"
      >
        <option value="all">{allLabel}</option>
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

const CATEGORY_OPTIONS: readonly SelectOption[] = TEMPLATE_CATEGORIES.map((category) => ({
  id: category.id,
  label: category.name,
}));

const CLASSIFICATION_OPTIONS: readonly SelectOption[] = (
  Object.keys(CLASSIFICATION_LABELS) as RecommendationClassification[]
).map((key) => ({
  id: key,
  label: CLASSIFICATION_LABELS[key],
}));

interface RecommendationFilterBarProps {
  readonly filters: RecommendationFilterState;
  readonly totalCount: number;
  readonly filteredCount: number;
  readonly activeFilterCount: number;
  readonly onSearchChange: (value: string) => void;
  readonly onCategoryChange: (value: TemplateCategoryId | 'all') => void;
  readonly onDurationChange: (value: ProgrammeDurationMonths | 'all') => void;
  readonly onClassificationChange: (value: RecommendationClassification | 'all') => void;
  readonly onDeliveryModeChange: (value: CatalogueDeliveryMode | 'all') => void;
  readonly onResetFilters: () => void;
}

export function RecommendationFilterBar({
  filters,
  totalCount,
  filteredCount,
  activeFilterCount,
  onSearchChange,
  onCategoryChange,
  onDurationChange,
  onClassificationChange,
  onDeliveryModeChange,
  onResetFilters,
}: RecommendationFilterBarProps) {
  return (
    <Card as="section" className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-950">Filter Recommendations</h2>
        <div className="flex flex-wrap items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="text-xs font-semibold text-slate-700"
          >
            Showing {filteredCount} of {totalCount} recommendation
            {totalCount === 1 ? '' : 's'}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
            >
              <ResetIcon className="h-3.5 w-3.5" />
              <span>Clear filters ({activeFilterCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Search */}
      <div>
        <label
          htmlFor="recommendation-search"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Search recommendations by programme name, matched objective, or contributing
          service
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            id="recommendation-search"
            type="search"
            value={filters.searchQuery}
            maxLength={MAX_RECOMMENDATION_SEARCH_LENGTH}
            onChange={(event) => {
              onSearchChange(event.target.value);
            }}
            placeholder="e.g. preventive, mental, EAP, OPD, fitness, diabetes..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 focus:outline-hidden"
          />
          {filters.searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear recommendation search query"
              onClick={() => {
                onSearchChange('');
              }}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 hover:text-slate-800"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Dropdown filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <RecommendationFilterSelect
          id="recommendation-filter-category"
          label="Programme category"
          value={filters.categoryId}
          allLabel="All categories"
          options={CATEGORY_OPTIONS}
          onChange={(val) => {
            onCategoryChange(
              val === 'all' ? 'all' : isValidTemplateCategoryId(val) ? val : 'all',
            );
          }}
        />

        <RecommendationFilterSelect
          id="recommendation-filter-classification"
          label="Alignment level"
          value={filters.classification}
          allLabel="All alignment levels"
          options={CLASSIFICATION_OPTIONS}
          onChange={(val) => {
            onClassificationChange(
              val === 'all'
                ? 'all'
                : isValidRecommendationClassification(val)
                  ? val
                  : 'all',
            );
          }}
        />

        <RecommendationFilterSelect
          id="recommendation-filter-duration"
          label="Supported duration"
          value={
            filters.durationMonths === 'all' ? 'all' : String(filters.durationMonths)
          }
          allLabel="Any duration"
          options={DURATION_MONTH_OPTIONS}
          onChange={(val) => {
            if (val === 'all') {
              onDurationChange('all');
              return;
            }
            const parsed = Number(val);
            onDurationChange(isValidDurationMonths(parsed) ? parsed : 'all');
          }}
        />

        <RecommendationFilterSelect
          id="recommendation-filter-delivery"
          label="Delivery mode"
          value={filters.deliveryMode}
          allLabel="All delivery modes"
          options={DELIVERY_MODE_OPTIONS}
          onChange={(val) => {
            onDeliveryModeChange(
              val === 'all' ? 'all' : isValidTemplateDeliveryMode(val) ? val : 'all',
            );
          }}
        />
      </div>
    </Card>
  );
}
