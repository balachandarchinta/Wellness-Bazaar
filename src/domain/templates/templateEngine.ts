import { CATALOGUE_SERVICES } from '../../data/catalogue';
import {
  CADENCE_OPTIONS,
  PROGRAMME_TYPE_OPTIONS,
  TEMPLATE_CATEGORIES,
} from '../../data/programmeTemplates';
import type { CatalogueService } from '../../types/catalogue';
import type {
  ProgrammeDurationMonths,
  ProgrammeTemplate,
  ProgrammeType,
  ResolvedProgrammeTemplate,
  ResolvedTemplateComponent,
  ScheduleCadence,
  TemplateCategoryDefinition,
  TemplateCategoryId,
  TemplateFilterState,
  TemplateSummaryMetrics,
} from '../../types/programmeTemplate';
import { findOptionLabel } from '../assessmentValidation';
import {
  sanitizeTemplateSearchQuery,
  validateProgrammeTemplate,
} from './templateValidation';

export function getTemplateCategoryName(
  categoryId: TemplateCategoryId,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): string {
  return categories.find((item) => item.id === categoryId)?.name ?? categoryId;
}

export function getProgrammeTypeLabel(type: ProgrammeType): string {
  return findOptionLabel(PROGRAMME_TYPE_OPTIONS, type);
}

export function getCadenceLabel(cadence: ScheduleCadence): string {
  return findOptionLabel(CADENCE_OPTIONS, cadence);
}

export function formatMonthWindow(startMonth: number, endMonth: number): string {
  if (startMonth === endMonth) {
    return `Month ${String(startMonth)}`;
  }
  return `Months ${String(startMonth)}–${String(endMonth)}`;
}

export function formatDurationLabel(months: ProgrammeDurationMonths): string {
  return `${String(months)} months`;
}

/**
 * Resolves a ProgrammeTemplate against the Phase 6 Catalogue without duplicating
 * catalogue data or mutating either dataset.
 */
export function resolveProgrammeTemplate(
  template: ProgrammeTemplate,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): ResolvedProgrammeTemplate {
  const serviceMap = new Map<string, CatalogueService>(
    catalogueServices.map((service) => [service.id, service]),
  );

  const resolvedComponents: ResolvedTemplateComponent[] = template.components.map(
    (component) => {
      const service = serviceMap.get(component.catalogueServiceId) ?? null;
      return {
        component,
        service,
        isMissingReference: service === null,
      };
    },
  );

  const coreComponents = resolvedComponents.filter(
    (item) => item.component.inclusionTier === 'core',
  );
  const optionalComponents = resolvedComponents.filter(
    (item) => item.component.inclusionTier === 'optional',
  );
  const missingReferenceIds = resolvedComponents
    .filter((item) => item.isMissingReference)
    .map((item) => item.component.catalogueServiceId);

  const uniqueServiceIds = new Set(
    resolvedComponents
      .filter((item) => item.service !== null)
      .map((item) => item.component.catalogueServiceId),
  );

  const validationIssues = validateProgrammeTemplate(
    template,
    catalogueServices,
    categories,
  );

  return {
    template,
    resolvedComponents,
    coreComponents,
    optionalComponents,
    uniqueCatalogueServiceCount: uniqueServiceIds.size,
    missingReferenceIds,
    validationIssues,
  };
}

function buildTemplateSearchHaystack(
  template: ProgrammeTemplate,
  categoryMap: ReadonlyMap<string, TemplateCategoryDefinition>,
  serviceMap: ReadonlyMap<string, CatalogueService>,
): string {
  const category = categoryMap.get(template.categoryId);
  const resolvedServiceNames = template.components
    .map((component) => serviceMap.get(component.catalogueServiceId)?.name ?? '')
    .filter(Boolean);

  return [
    template.name,
    template.shortDescription,
    template.detailedDescription,
    category?.name ?? '',
    category?.shortName ?? '',
    ...template.objectives,
    ...template.tags,
    ...resolvedServiceNames,
  ]
    .join(' ')
    .toLowerCase();
}

/**
 * Deterministic, data-driven search and filter engine for Programme Templates.
 */
export function filterProgrammeTemplates(
  templates: readonly ProgrammeTemplate[],
  filters: TemplateFilterState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): readonly ProgrammeTemplate[] {
  const cleanedQuery = sanitizeTemplateSearchQuery(filters.searchQuery).toLowerCase();
  const queryTokens =
    cleanedQuery.length > 0 ? cleanedQuery.split(' ').filter(Boolean) : [];
  const categoryMap = new Map<string, TemplateCategoryDefinition>(
    categories.map((category) => [category.id, category]),
  );
  const serviceMap = new Map<string, CatalogueService>(
    catalogueServices.map((service) => [service.id, service]),
  );

  return templates.filter((template) => {
    if (!filters.includeInactive && template.status !== 'active') {
      return false;
    }

    if (filters.categoryId !== 'all' && template.categoryId !== filters.categoryId) {
      return false;
    }

    if (
      filters.durationMonths !== 'all' &&
      !template.supportedDurations.includes(filters.durationMonths)
    ) {
      return false;
    }

    if (
      filters.deliveryMode !== 'all' &&
      !template.deliveryModes.includes(filters.deliveryMode)
    ) {
      return false;
    }

    if (queryTokens.length > 0) {
      const haystack = buildTemplateSearchHaystack(template, categoryMap, serviceMap);
      return queryTokens.every((token) => haystack.includes(token));
    }

    return true;
  });
}

/**
 * Computes dataset-grounded overview metrics across active templates.
 */
export function computeTemplateSummary(
  allTemplates: readonly ProgrammeTemplate[],
  filteredTemplates: readonly ProgrammeTemplate[],
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): TemplateSummaryMetrics {
  const activeTemplates = allTemplates.filter((template) => template.status === 'active');
  const categoryCounts: Record<string, number> = {};

  for (const category of categories) {
    categoryCounts[category.id] = 0;
  }

  const referencedServiceIds = new Set<string>();
  const durationSet = new Set<ProgrammeDurationMonths>();

  for (const template of activeTemplates) {
    categoryCounts[template.categoryId] = (categoryCounts[template.categoryId] ?? 0) + 1;
    for (const component of template.components) {
      referencedServiceIds.add(component.catalogueServiceId);
    }
    for (const duration of template.supportedDurations) {
      durationSet.add(duration);
    }
  }

  const categoriesWithTemplatesCount = Object.values(categoryCounts).filter(
    (count) => count > 0,
  ).length;

  const supportedDurations = Array.from(durationSet).sort((a, b) => a - b);

  return {
    totalActiveTemplates: activeTemplates.length,
    filteredTemplatesCount: filteredTemplates.length,
    categoriesWithTemplatesCount,
    totalCategoriesCount: categories.length,
    totalUniqueCatalogueServicesReferenced: referencedServiceIds.size,
    supportedDurations,
    categoryCounts,
  };
}

export function countActiveTemplateFilters(filters: TemplateFilterState): number {
  let count = 0;
  if (sanitizeTemplateSearchQuery(filters.searchQuery).length > 0) {
    count += 1;
  }
  if (filters.categoryId !== 'all') {
    count += 1;
  }
  if (filters.durationMonths !== 'all') {
    count += 1;
  }
  if (filters.deliveryMode !== 'all') {
    count += 1;
  }
  return count;
}
