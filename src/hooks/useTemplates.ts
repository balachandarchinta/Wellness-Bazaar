import { useCallback, useMemo, useState } from 'react';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import {
  INITIAL_TEMPLATE_FILTERS,
  PROGRAMME_TEMPLATES,
  TEMPLATE_CATEGORIES,
} from '../data/programmeTemplates';
import {
  computeTemplateSummary,
  countActiveTemplateFilters,
  filterProgrammeTemplates,
  resolveProgrammeTemplate,
} from '../domain/templates/templateEngine';
import { MAX_TEMPLATE_SEARCH_LENGTH } from '../domain/templates/templateValidation';
import type { CatalogueDeliveryMode, CatalogueService } from '../types/catalogue';
import type {
  ProgrammeDurationMonths,
  ResolvedProgrammeTemplate,
  TemplateCategoryId,
  TemplateFilterState,
  TemplateSummaryMetrics,
} from '../types/programmeTemplate';

export interface UseTemplatesResult {
  readonly filters: TemplateFilterState;
  readonly resolvedTemplates: readonly ResolvedProgrammeTemplate[];
  readonly summary: TemplateSummaryMetrics;
  readonly activeFilterCount: number;
  readonly selectedTemplate: ResolvedProgrammeTemplate | null;
  readonly inspectedCatalogueService: CatalogueService | null;
  readonly setSearchQuery: (value: string) => void;
  readonly setCategoryFilter: (value: TemplateCategoryId | 'all') => void;
  readonly setDurationFilter: (value: ProgrammeDurationMonths | 'all') => void;
  readonly setDeliveryModeFilter: (value: CatalogueDeliveryMode | 'all') => void;
  readonly resetFilters: () => void;
  readonly selectTemplate: (templateId: string) => void;
  readonly closeTemplateDetail: () => void;
  readonly inspectCatalogueService: (serviceId: string) => void;
  readonly closeInspectedCatalogueService: () => void;
}

export function useTemplates(): UseTemplatesResult {
  const [filters, setFilters] = useState<TemplateFilterState>(INITIAL_TEMPLATE_FILTERS);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [inspectedServiceId, setInspectedServiceId] = useState<string | null>(null);

  const filteredTemplates = useMemo(
    () =>
      filterProgrammeTemplates(
        PROGRAMME_TEMPLATES,
        filters,
        CATALOGUE_SERVICES,
        TEMPLATE_CATEGORIES,
      ),
    [filters],
  );

  const resolvedTemplates = useMemo(
    () =>
      filteredTemplates.map((template) =>
        resolveProgrammeTemplate(template, CATALOGUE_SERVICES, TEMPLATE_CATEGORIES),
      ),
    [filteredTemplates],
  );

  const summary = useMemo(
    () =>
      computeTemplateSummary(PROGRAMME_TEMPLATES, filteredTemplates, TEMPLATE_CATEGORIES),
    [filteredTemplates],
  );

  const activeFilterCount = useMemo(() => countActiveTemplateFilters(filters), [filters]);

  const selectedTemplate = useMemo(() => {
    if (!selectedTemplateId) {
      return null;
    }
    const found = PROGRAMME_TEMPLATES.find((item) => item.id === selectedTemplateId);
    return found
      ? resolveProgrammeTemplate(found, CATALOGUE_SERVICES, TEMPLATE_CATEGORIES)
      : null;
  }, [selectedTemplateId]);

  const inspectedCatalogueService = useMemo(
    () =>
      inspectedServiceId
        ? (CATALOGUE_SERVICES.find((service) => service.id === inspectedServiceId) ??
          null)
        : null,
    [inspectedServiceId],
  );

  const setSearchQuery = useCallback((value: string) => {
    setFilters((prev) => ({
      ...prev,
      searchQuery: value.slice(0, MAX_TEMPLATE_SEARCH_LENGTH),
    }));
  }, []);

  const setCategoryFilter = useCallback((value: TemplateCategoryId | 'all') => {
    setFilters((prev) => ({ ...prev, categoryId: value }));
  }, []);

  const setDurationFilter = useCallback((value: ProgrammeDurationMonths | 'all') => {
    setFilters((prev) => ({ ...prev, durationMonths: value }));
  }, []);

  const setDeliveryModeFilter = useCallback((value: CatalogueDeliveryMode | 'all') => {
    setFilters((prev) => ({ ...prev, deliveryMode: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_TEMPLATE_FILTERS);
  }, []);

  const selectTemplate = useCallback((templateId: string) => {
    setSelectedTemplateId(templateId);
    setInspectedServiceId(null);
  }, []);

  const closeTemplateDetail = useCallback(() => {
    setInspectedServiceId(null);
    setSelectedTemplateId(null);
  }, []);

  const inspectCatalogueService = useCallback((serviceId: string) => {
    setInspectedServiceId(serviceId);
  }, []);

  const closeInspectedCatalogueService = useCallback(() => {
    setInspectedServiceId(null);
  }, []);

  return {
    filters,
    resolvedTemplates,
    summary,
    activeFilterCount,
    selectedTemplate,
    inspectedCatalogueService,
    setSearchQuery,
    setCategoryFilter,
    setDurationFilter,
    setDeliveryModeFilter,
    resetFilters,
    selectTemplate,
    closeTemplateDetail,
    inspectCatalogueService,
    closeInspectedCatalogueService,
  };
}
