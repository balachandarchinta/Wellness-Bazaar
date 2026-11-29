import {
  CATALOGUE_CATEGORIES,
  DELIVERY_MODE_OPTIONS,
  FAMILY_APPLICABILITY_OPTIONS,
  LOCATION_APPLICABILITY_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from '../../data/catalogue';
import {
  isValidCategoryId,
  isValidDeliveryMode,
  isValidFamilyApplicability,
  isValidLocationApplicability,
  isValidServiceType,
  MAX_CATALOGUE_SEARCH_LENGTH,
} from '../../domain/catalogue/catalogueValidation';
import type {
  CatalogueCategoryId,
  CatalogueDeliveryMode,
  CatalogueFilterState,
  CatalogueServiceType,
  FamilyApplicability,
  LocationApplicability,
} from '../../types/catalogue';
import { Card } from '../Card';
import { CloseIcon, ResetIcon, SearchIcon } from '../Icons';

interface SelectOption {
  readonly id: string;
  readonly label: string;
}

interface FilterSelectProps {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly allLabel: string;
  readonly options: readonly SelectOption[];
  readonly onChange: (value: string) => void;
}

function FilterSelect({
  id,
  label,
  value,
  allLabel,
  options,
  onChange,
}: FilterSelectProps) {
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

interface CatalogueFilterBarProps {
  readonly filters: CatalogueFilterState;
  readonly totalActiveCount: number;
  readonly filteredCount: number;
  readonly activeFilterCount: number;
  readonly onSearchChange: (value: string) => void;
  readonly onCategoryChange: (value: CatalogueCategoryId | 'all') => void;
  readonly onDeliveryModeChange: (value: CatalogueDeliveryMode | 'all') => void;
  readonly onServiceTypeChange: (value: CatalogueServiceType | 'all') => void;
  readonly onFamilyChange: (value: FamilyApplicability | 'all') => void;
  readonly onLocationChange: (value: LocationApplicability | 'all') => void;
  readonly onResetFilters: () => void;
}

const CATEGORY_SELECT_OPTIONS: readonly SelectOption[] = CATALOGUE_CATEGORIES.map(
  (category) => ({
    id: category.id,
    label: category.name,
  }),
);

export function CatalogueFilterBar({
  filters,
  totalActiveCount,
  filteredCount,
  activeFilterCount,
  onSearchChange,
  onCategoryChange,
  onDeliveryModeChange,
  onServiceTypeChange,
  onFamilyChange,
  onLocationChange,
  onResetFilters,
}: CatalogueFilterBarProps) {
  return (
    <Card as="section" className="space-y-4 p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-slate-950">Search &amp; Filter</h2>
        <div className="flex flex-wrap items-center gap-3">
          <p
            role="status"
            aria-live="polite"
            className="text-xs font-semibold text-slate-700"
          >
            Showing {filteredCount} of {totalActiveCount} service
            {totalActiveCount === 1 ? '' : 's'}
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

      {/* Search Input */}
      <div>
        <label
          htmlFor="catalogue-search"
          className="mb-1.5 block text-xs font-semibold text-slate-700"
        >
          Search services by name, description, category, or tags
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-500">
            <SearchIcon className="h-4 w-4" />
          </span>
          <input
            id="catalogue-search"
            type="search"
            value={filters.searchQuery}
            maxLength={MAX_CATALOGUE_SEARCH_LENGTH}
            onChange={(event) => {
              onSearchChange(event.target.value);
            }}
            placeholder="e.g. teleconsultation, dental, home collection, EAP, diabetes, webinar..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 focus:outline-hidden"
          />
          {filters.searchQuery.length > 0 && (
            <button
              type="button"
              aria-label="Clear search query"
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

      {/* Attribute Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <FilterSelect
          id="catalogue-filter-category"
          label="Category"
          value={filters.categoryId}
          allLabel="All categories"
          options={CATEGORY_SELECT_OPTIONS}
          onChange={(val) => {
            onCategoryChange(
              val === 'all' ? 'all' : isValidCategoryId(val) ? val : 'all',
            );
          }}
        />

        <FilterSelect
          id="catalogue-filter-delivery"
          label="Delivery mode"
          value={filters.deliveryMode}
          allLabel="All delivery modes"
          options={DELIVERY_MODE_OPTIONS}
          onChange={(val) => {
            onDeliveryModeChange(
              val === 'all' ? 'all' : isValidDeliveryMode(val) ? val : 'all',
            );
          }}
        />

        <FilterSelect
          id="catalogue-filter-type"
          label="Service type"
          value={filters.serviceType}
          allLabel="All service types"
          options={SERVICE_TYPE_OPTIONS}
          onChange={(val) => {
            onServiceTypeChange(
              val === 'all' ? 'all' : isValidServiceType(val) ? val : 'all',
            );
          }}
        />

        <FilterSelect
          id="catalogue-filter-family"
          label="Family applicability"
          value={filters.familyApplicability}
          allLabel="Any family scope"
          options={FAMILY_APPLICABILITY_OPTIONS}
          onChange={(val) => {
            onFamilyChange(
              val === 'all' ? 'all' : isValidFamilyApplicability(val) ? val : 'all',
            );
          }}
        />

        <FilterSelect
          id="catalogue-filter-location"
          label="Location reach"
          value={filters.locationApplicability}
          allLabel="All location models"
          options={LOCATION_APPLICABILITY_OPTIONS}
          onChange={(val) => {
            onLocationChange(
              val === 'all' ? 'all' : isValidLocationApplicability(val) ? val : 'all',
            );
          }}
        />
      </div>
    </Card>
  );
}
