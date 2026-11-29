import { WELLNESS_OBJECTIVE_OPTIONS } from '../../data/assessment';
import {
  CATALOGUE_CATEGORIES,
  DELIVERY_MODE_OPTIONS,
  FAMILY_APPLICABILITY_OPTIONS,
  LOCATION_APPLICABILITY_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from '../../data/catalogue';
import type { WellnessNeedsProfile } from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import type {
  CatalogueCategoryDefinition,
  CatalogueCategoryId,
  CatalogueContextSnapshot,
  CatalogueDeliveryMode,
  CatalogueFilterState,
  CatalogueService,
  CatalogueServiceType,
  CatalogueSummaryMetrics,
  FamilyApplicability,
  LocationApplicability,
} from '../../types/catalogue';
import { findOptionLabel } from '../assessmentValidation';
import { sanitizeCatalogueSearchQuery } from './catalogueValidation';

export function getCategoryById(
  categoryId: CatalogueCategoryId,
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): CatalogueCategoryDefinition | undefined {
  return categories.find((item) => item.id === categoryId);
}

export function getCategoryName(
  categoryId: CatalogueCategoryId,
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): string {
  return getCategoryById(categoryId, categories)?.name ?? categoryId;
}

export function getDeliveryModeLabel(mode: CatalogueDeliveryMode): string {
  return findOptionLabel(DELIVERY_MODE_OPTIONS, mode);
}

export function getServiceTypeLabel(serviceType: CatalogueServiceType): string {
  return findOptionLabel(SERVICE_TYPE_OPTIONS, serviceType);
}

export function getFamilyApplicabilityLabel(value: FamilyApplicability): string {
  return findOptionLabel(FAMILY_APPLICABILITY_OPTIONS, value);
}

export function getLocationApplicabilityLabel(value: LocationApplicability): string {
  return findOptionLabel(LOCATION_APPLICABILITY_OPTIONS, value);
}

function buildSearchHaystack(
  service: CatalogueService,
  categoryMap: ReadonlyMap<string, CatalogueCategoryDefinition>,
): string {
  const category = categoryMap.get(service.categoryId);
  return [
    service.name,
    service.shortDescription,
    service.detailedDescription,
    service.subcategory,
    category?.name ?? '',
    category?.shortName ?? '',
    ...service.tags,
    ...service.includedComponents,
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Pure, data-driven search and filter engine for the Wellness Catalogue.
 * Supports adding new categories without modifying engine code.
 */
export function filterCatalogueServices(
  services: readonly CatalogueService[],
  filters: CatalogueFilterState,
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): readonly CatalogueService[] {
  const cleanedQuery = sanitizeCatalogueSearchQuery(filters.searchQuery).toLowerCase();
  const queryTokens =
    cleanedQuery.length > 0 ? cleanedQuery.split(' ').filter(Boolean) : [];
  const categoryMap = new Map<string, CatalogueCategoryDefinition>(
    categories.map((category) => [category.id, category]),
  );

  return services.filter((service) => {
    if (!filters.includeInactive && service.status !== 'active') {
      return false;
    }

    if (filters.categoryId !== 'all' && service.categoryId !== filters.categoryId) {
      return false;
    }

    if (
      filters.deliveryMode !== 'all' &&
      !service.deliveryModes.includes(filters.deliveryMode)
    ) {
      return false;
    }

    if (filters.serviceType !== 'all' && service.serviceType !== filters.serviceType) {
      return false;
    }

    if (
      filters.familyApplicability !== 'all' &&
      service.familyApplicability !== filters.familyApplicability
    ) {
      return false;
    }

    if (
      filters.locationApplicability !== 'all' &&
      service.locationApplicability !== filters.locationApplicability
    ) {
      return false;
    }

    if (queryTokens.length > 0) {
      const haystack = buildSearchHaystack(service, categoryMap);
      return queryTokens.every((token) => haystack.includes(token));
    }

    return true;
  });
}

/**
 * Computes dataset-grounded summary metrics for the catalogue workspace.
 */
export function computeCatalogueSummary(
  allServices: readonly CatalogueService[],
  filteredServices: readonly CatalogueService[],
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): CatalogueSummaryMetrics {
  const activeServices = allServices.filter((service) => service.status === 'active');
  const categoryCounts: Record<string, number> = {};

  for (const category of categories) {
    categoryCounts[category.id] = 0;
  }

  const serviceTypes = new Set<string>();
  let familyEligibleCount = 0;

  for (const service of activeServices) {
    categoryCounts[service.categoryId] = (categoryCounts[service.categoryId] ?? 0) + 1;
    serviceTypes.add(service.serviceType);
    if (service.familyApplicability !== 'employee_only') {
      familyEligibleCount += 1;
    }
  }

  const categoriesWithServicesCount = Object.values(categoryCounts).filter(
    (count) => count > 0,
  ).length;

  return {
    totalActiveServices: activeServices.length,
    filteredServicesCount: filteredServices.length,
    categoriesWithServicesCount,
    totalCategoriesCount: categories.length,
    serviceTypesCount: serviceTypes.size,
    familyEligibleCount,
    categoryCounts,
  };
}

export function countActiveCatalogueFilters(filters: CatalogueFilterState): number {
  let count = 0;
  if (sanitizeCatalogueSearchQuery(filters.searchQuery).length > 0) {
    count += 1;
  }
  if (filters.categoryId !== 'all') {
    count += 1;
  }
  if (filters.deliveryMode !== 'all') {
    count += 1;
  }
  if (filters.serviceType !== 'all') {
    count += 1;
  }
  if (filters.familyApplicability !== 'all') {
    count += 1;
  }
  if (filters.locationApplicability !== 'all') {
    count += 1;
  }
  return count;
}

/**
 * Extracts read-only corporate wellness context from the confirmed Phase 3 Assessment
 * and Phase 4 Needs Profile without altering source state or scoring catalogue items.
 */
export function buildCatalogueContextSnapshot(
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
): CatalogueContextSnapshot {
  const budgetConstraint = profile.constraints.find((item) => item.id === 'budget');
  const durationConstraint = profile.constraints.find((item) => item.id === 'duration');
  const objectives = assessmentData.wellnessObjectives.map((id) =>
    findOptionLabel(WELLNESS_OBJECTIVE_OPTIONS, id),
  );

  return {
    organisationLabel: profile.executiveSummary.organisationLabel,
    workforceSizeLabel: profile.executiveSummary.workforceSizeLabel,
    budgetLabel: budgetConstraint?.capturedValue ?? 'Not specified yet',
    durationLabel: durationConstraint?.capturedValue ?? 'Flexible',
    existingProgrammesSummary:
      profile.existingProgrammeContext.reportedProgrammes.length > 0
        ? profile.existingProgrammeContext.reportedProgrammes.join(', ')
        : 'None reported / to be confirmed',
    objectives,
    primaryPriorities: profile.primaryPriorities.map((item) => item.category),
    secondaryPriorities: profile.secondaryPriorities.map((item) => item.category),
  };
}
