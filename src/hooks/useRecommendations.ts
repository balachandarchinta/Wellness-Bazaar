import { useCallback, useMemo, useState } from 'react';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { PROGRAMME_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/programmeTemplates';
import {
  countActiveRecommendationFilters,
  filterRecommendations,
  generateRecommendations,
  INITIAL_RECOMMENDATION_FILTERS,
} from '../domain/recommendations/recommendationEngine';
import {
  computeRecommendationContextFingerprint,
  MAX_RECOMMENDATION_SEARCH_LENGTH,
} from '../domain/recommendations/recommendationValidation';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';
import type { CatalogueDeliveryMode, CatalogueService } from '../types/catalogue';
import type {
  ProgrammeDurationMonths,
  TemplateCategoryId,
} from '../types/programmeTemplate';
import type {
  ProgrammeRecommendation,
  RecommendationClassification,
  RecommendationFilterState,
  RecommendationRunResult,
} from '../types/recommendation';

export interface UseRecommendationsResult {
  readonly result: RecommendationRunResult | null;
  readonly filteredRecommendations: readonly ProgrammeRecommendation[];
  readonly filters: RecommendationFilterState;
  readonly activeFilterCount: number;
  readonly isStale: boolean;
  readonly refreshCount: number;
  readonly selectedRecommendation: ProgrammeRecommendation | null;
  readonly inspectedCatalogueService: CatalogueService | null;
  readonly setSearchQuery: (value: string) => void;
  readonly setCategoryFilter: (value: TemplateCategoryId | 'all') => void;
  readonly setDurationFilter: (value: ProgrammeDurationMonths | 'all') => void;
  readonly setClassificationFilter: (value: RecommendationClassification | 'all') => void;
  readonly setDeliveryModeFilter: (value: CatalogueDeliveryMode | 'all') => void;
  readonly resetFilters: () => void;
  readonly refreshRecommendations: () => void;
  readonly selectRecommendation: (templateId: string) => void;
  readonly closeRecommendationDetail: () => void;
  readonly inspectCatalogueService: (serviceId: string) => void;
  readonly closeInspectedCatalogueService: () => void;
}

/**
 * Manages session-only Recommendation Engine state derived strictly from the
 * confirmed Phase 3 Assessment and confirmed Phase 4 Wellness Needs Profile.
 * Automatically invalidates/recomputes whenever confirmed context changes so
 * stale recommendations are never presented silently.
 */
export function useRecommendations(
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile | null,
  isAssessmentConfirmed: boolean,
  isProfileConfirmed: boolean,
): UseRecommendationsResult {
  const [filters, setFilters] = useState<RecommendationFilterState>(
    INITIAL_RECOMMENDATION_FILTERS,
  );
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [inspectedServiceId, setInspectedServiceId] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const isContextConfirmed =
    isAssessmentConfirmed && isProfileConfirmed && profile !== null;

  const activeFingerprint = useMemo(() => {
    if (!profile) {
      return null;
    }
    return computeRecommendationContextFingerprint(assessmentData, profile);
  }, [assessmentData, profile]);

  const result = useMemo<RecommendationRunResult | null>(() => {
    if (!isAssessmentConfirmed || !isProfileConfirmed || !profile) {
      return null;
    }
    return generateRecommendations(
      assessmentData,
      profile,
      PROGRAMME_TEMPLATES,
      CATALOGUE_SERVICES,
      TEMPLATE_CATEGORIES,
    );
  }, [assessmentData, profile, isAssessmentConfirmed, isProfileConfirmed]);

  const isStale =
    !isContextConfirmed ||
    (result !== null &&
      activeFingerprint !== null &&
      result.contextFingerprint !== activeFingerprint);

  const filteredRecommendations = useMemo(() => {
    if (!result) {
      return [];
    }
    return filterRecommendations(result.recommendations, filters, TEMPLATE_CATEGORIES);
  }, [result, filters]);

  const activeFilterCount = useMemo(
    () => countActiveRecommendationFilters(filters),
    [filters],
  );

  const selectedRecommendation = useMemo(() => {
    if (!result || !selectedTemplateId) {
      return null;
    }
    return (
      result.recommendations.find((item) => item.templateId === selectedTemplateId) ??
      null
    );
  }, [result, selectedTemplateId]);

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
      searchQuery: value.slice(0, MAX_RECOMMENDATION_SEARCH_LENGTH),
    }));
  }, []);

  const setCategoryFilter = useCallback((value: TemplateCategoryId | 'all') => {
    setFilters((prev) => ({ ...prev, categoryId: value }));
  }, []);

  const setDurationFilter = useCallback((value: ProgrammeDurationMonths | 'all') => {
    setFilters((prev) => ({ ...prev, durationMonths: value }));
  }, []);

  const setClassificationFilter = useCallback(
    (value: RecommendationClassification | 'all') => {
      setFilters((prev) => ({ ...prev, classification: value }));
    },
    [],
  );

  const setDeliveryModeFilter = useCallback((value: CatalogueDeliveryMode | 'all') => {
    setFilters((prev) => ({ ...prev, deliveryMode: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_RECOMMENDATION_FILTERS);
  }, []);

  const refreshRecommendations = useCallback(() => {
    setSelectedTemplateId(null);
    setInspectedServiceId(null);
    setRefreshCount((prev) => prev + 1);
  }, []);

  const selectRecommendation = useCallback((templateId: string) => {
    setSelectedTemplateId(templateId);
    setInspectedServiceId(null);
  }, []);

  const closeRecommendationDetail = useCallback(() => {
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
    result,
    filteredRecommendations,
    filters,
    activeFilterCount,
    isStale,
    refreshCount,
    selectedRecommendation,
    inspectedCatalogueService,
    setSearchQuery,
    setCategoryFilter,
    setDurationFilter,
    setClassificationFilter,
    setDeliveryModeFilter,
    resetFilters,
    refreshRecommendations,
    selectRecommendation,
    closeRecommendationDetail,
    inspectCatalogueService,
    closeInspectedCatalogueService,
  };
}
