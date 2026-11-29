import { useCallback, useMemo, useState } from 'react';
import {
  CATALOGUE_CATEGORIES,
  CATALOGUE_SERVICES,
  INITIAL_CATALOGUE_FILTERS,
} from '../data/catalogue';
import {
  computeCatalogueSummary,
  countActiveCatalogueFilters,
  filterCatalogueServices,
} from '../domain/catalogue/catalogueEngine';
import { MAX_CATALOGUE_SEARCH_LENGTH } from '../domain/catalogue/catalogueValidation';
import type {
  CatalogueCategoryId,
  CatalogueDeliveryMode,
  CatalogueFilterState,
  CatalogueService,
  CatalogueServiceType,
  CatalogueSummaryMetrics,
  FamilyApplicability,
  LocationApplicability,
} from '../types/catalogue';

export interface UseCatalogueResult {
  readonly filters: CatalogueFilterState;
  readonly filteredServices: readonly CatalogueService[];
  readonly summary: CatalogueSummaryMetrics;
  readonly activeFilterCount: number;
  readonly selectedService: CatalogueService | null;
  readonly setSearchQuery: (value: string) => void;
  readonly setCategoryFilter: (value: CatalogueCategoryId | 'all') => void;
  readonly setDeliveryModeFilter: (value: CatalogueDeliveryMode | 'all') => void;
  readonly setServiceTypeFilter: (value: CatalogueServiceType | 'all') => void;
  readonly setFamilyFilter: (value: FamilyApplicability | 'all') => void;
  readonly setLocationFilter: (value: LocationApplicability | 'all') => void;
  readonly resetFilters: () => void;
  readonly selectService: (serviceId: string) => void;
  readonly closeServiceDetail: () => void;
}

export function useCatalogue(): UseCatalogueResult {
  const [filters, setFilters] = useState<CatalogueFilterState>(INITIAL_CATALOGUE_FILTERS);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const filteredServices = useMemo(
    () => filterCatalogueServices(CATALOGUE_SERVICES, filters, CATALOGUE_CATEGORIES),
    [filters],
  );

  const summary = useMemo(
    () =>
      computeCatalogueSummary(CATALOGUE_SERVICES, filteredServices, CATALOGUE_CATEGORIES),
    [filteredServices],
  );

  const activeFilterCount = useMemo(
    () => countActiveCatalogueFilters(filters),
    [filters],
  );

  const selectedService = useMemo(
    () =>
      selectedServiceId
        ? (CATALOGUE_SERVICES.find((service) => service.id === selectedServiceId) ?? null)
        : null,
    [selectedServiceId],
  );

  const setSearchQuery = useCallback((value: string) => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: value.slice(0, MAX_CATALOGUE_SEARCH_LENGTH),
    }));
  }, []);

  const setCategoryFilter = useCallback((value: CatalogueCategoryId | 'all') => {
    setFilters((prev) => ({ ...prev, categoryId: value }));
  }, []);

  const setDeliveryModeFilter = useCallback((value: CatalogueDeliveryMode | 'all') => {
    setFilters((prev) => ({ ...prev, deliveryMode: value }));
  }, []);

  const setServiceTypeFilter = useCallback((value: CatalogueServiceType | 'all') => {
    setFilters((prev) => ({ ...prev, serviceType: value }));
  }, []);

  const setFamilyFilter = useCallback((value: FamilyApplicability | 'all') => {
    setFilters((prev) => ({ ...prev, familyApplicability: value }));
  }, []);

  const setLocationFilter = useCallback((value: LocationApplicability | 'all') => {
    setFilters((prev) => ({ ...prev, locationApplicability: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_CATALOGUE_FILTERS);
  }, []);

  const selectService = useCallback((serviceId: string) => {
    setSelectedServiceId(serviceId);
  }, []);

  const closeServiceDetail = useCallback(() => {
    setSelectedServiceId(null);
  }, []);

  return {
    filters,
    filteredServices,
    summary,
    activeFilterCount,
    selectedService,
    setSearchQuery,
    setCategoryFilter,
    setDeliveryModeFilter,
    setServiceTypeFilter,
    setFamilyFilter,
    setLocationFilter,
    resetFilters,
    selectService,
    closeServiceDetail,
  };
}
