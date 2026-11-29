import { useCallback, useMemo, useState } from 'react';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { buildPackageComparison } from '../domain/comparison/comparisonEngine';
import {
  canAddToComparison,
  MAX_COMPARISON_PROGRAMMES,
  reconcileComparisonSelection,
} from '../domain/comparison/comparisonValidation';
import type { CatalogueService } from '../types/catalogue';
import type {
  ComparisonSelectionValidation,
  PackageComparisonModel,
} from '../types/comparison';
import type { RecommendationRunResult } from '../types/recommendation';

export interface UseComparisonResult {
  readonly selectedTemplateIds: readonly string[];
  readonly validation: ComparisonSelectionValidation;
  readonly comparison: PackageComparisonModel | null;
  readonly isLimitReached: boolean;
  readonly differencesOnly: boolean;
  readonly preferredTemplateId: string | null;
  readonly contextChangeNotice: string | null;
  readonly selectionFeedback: string | null;
  readonly inspectedCatalogueService: CatalogueService | null;
  readonly addProgramme: (templateId: string) => boolean;
  readonly removeProgramme: (templateId: string) => void;
  readonly toggleProgramme: (templateId: string) => void;
  readonly selectTopRecommended: (count?: number) => void;
  readonly clearSelection: () => void;
  readonly setDifferencesOnly: (value: boolean) => void;
  readonly selectPreferredTemplate: (templateId: string | null) => void;
  readonly inspectCatalogueService: (serviceId: string) => void;
  readonly closeInspectedCatalogueService: () => void;
}

/**
 * Manages session-only Package Comparison selection and state.
 * Automatically reconciles selections against the active Phase 8 recommendation
 * context, preventing stale programme IDs or stale Phase 10 selections when the
 * confirmed Assessment or Needs Profile changes.
 */
export function useComparison(
  recommendationRun: RecommendationRunResult | null,
): UseComparisonResult {
  const [rawSelectedIds, setRawSelectedIds] = useState<readonly string[]>([]);
  const [selectedFingerprint, setSelectedFingerprint] = useState<string | null>(null);
  const [rawPreferredId, setRawPreferredId] = useState<string | null>(null);
  const [preferredFingerprint, setPreferredFingerprint] = useState<string | null>(null);
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [selectionFeedback, setSelectionFeedback] = useState<string | null>(null);
  const [inspectedServiceId, setInspectedServiceId] = useState<string | null>(null);

  const availableRecommendations = useMemo(
    () => recommendationRun?.recommendations ?? [],
    [recommendationRun],
  );
  const currentFingerprint = recommendationRun?.contextFingerprint ?? null;

  // Reconcile stored IDs against current valid recommendation set
  const validation = useMemo(
    () => reconcileComparisonSelection(rawSelectedIds, availableRecommendations),
    [rawSelectedIds, availableRecommendations],
  );

  const selectedTemplateIds = validation.validIds;
  const isLimitReached = selectedTemplateIds.length >= MAX_COMPARISON_PROGRAMMES;

  // Detect when confirmed context changed after selections were made
  const contextChangeNotice = useMemo(() => {
    if (!currentFingerprint || !selectedFingerprint || selectedTemplateIds.length === 0) {
      return null;
    }
    if (selectedFingerprint !== currentFingerprint) {
      return 'Your confirmed Assessment or Wellness Needs Profile changed after these programmes were selected. Comparison metrics have been refreshed against the latest recommendations—you may also load the new top shortlist.';
    }
    return null;
  }, [currentFingerprint, selectedFingerprint, selectedTemplateIds.length]);

  // Automatically invalidate Phase 10 preferred choice if context changed or programme was removed
  const preferredTemplateId = useMemo(() => {
    if (!rawPreferredId || !currentFingerprint) {
      return null;
    }
    if (preferredFingerprint !== currentFingerprint) {
      return null;
    }
    return selectedTemplateIds.includes(rawPreferredId) ? rawPreferredId : null;
  }, [rawPreferredId, preferredFingerprint, currentFingerprint, selectedTemplateIds]);

  const comparison = useMemo<PackageComparisonModel | null>(() => {
    if (!recommendationRun) {
      return null;
    }
    return buildPackageComparison(selectedTemplateIds, recommendationRun);
  }, [recommendationRun, selectedTemplateIds]);

  const inspectedCatalogueService = useMemo(
    () =>
      inspectedServiceId
        ? (CATALOGUE_SERVICES.find((service) => service.id === inspectedServiceId) ??
          null)
        : null,
    [inspectedServiceId],
  );

  const addProgramme = useCallback(
    (templateId: string): boolean => {
      const check = canAddToComparison(
        selectedTemplateIds,
        templateId,
        availableRecommendations,
      );
      if (!check.allowed) {
        setSelectionFeedback(check.reason ?? null);
        return false;
      }

      setRawSelectedIds([...selectedTemplateIds, templateId]);
      setSelectedFingerprint(currentFingerprint);
      setSelectionFeedback(null);
      return true;
    },
    [selectedTemplateIds, availableRecommendations, currentFingerprint],
  );

  const removeProgramme = useCallback(
    (templateId: string) => {
      const next = selectedTemplateIds.filter((id) => id !== templateId);
      setRawSelectedIds(next);
      setSelectedFingerprint(next.length > 0 ? currentFingerprint : null);
      if (rawPreferredId === templateId) {
        setRawPreferredId(null);
        setPreferredFingerprint(null);
      }
      setSelectionFeedback(null);
    },
    [selectedTemplateIds, currentFingerprint, rawPreferredId],
  );

  const toggleProgramme = useCallback(
    (templateId: string) => {
      if (selectedTemplateIds.includes(templateId)) {
        removeProgramme(templateId);
      } else {
        addProgramme(templateId);
      }
    },
    [selectedTemplateIds, removeProgramme, addProgramme],
  );

  const selectTopRecommended = useCallback(
    (count: number = MAX_COMPARISON_PROGRAMMES) => {
      const bounded = Math.min(Math.max(1, count), MAX_COMPARISON_PROGRAMMES);
      const topIds = availableRecommendations
        .slice(0, bounded)
        .map((item) => item.templateId);
      setRawSelectedIds(topIds);
      setSelectedFingerprint(topIds.length > 0 ? currentFingerprint : null);
      setRawPreferredId(null);
      setPreferredFingerprint(null);
      setSelectionFeedback(null);
    },
    [availableRecommendations, currentFingerprint],
  );

  const clearSelection = useCallback(() => {
    setRawSelectedIds([]);
    setSelectedFingerprint(null);
    setRawPreferredId(null);
    setPreferredFingerprint(null);
    setSelectionFeedback(null);
  }, []);

  const selectPreferredTemplate = useCallback(
    (templateId: string | null) => {
      if (templateId === null) {
        setRawPreferredId(null);
        setPreferredFingerprint(null);
        return;
      }
      if (!selectedTemplateIds.includes(templateId)) {
        return;
      }
      setRawPreferredId(templateId);
      setPreferredFingerprint(currentFingerprint);
    },
    [selectedTemplateIds, currentFingerprint],
  );

  const inspectCatalogueService = useCallback((serviceId: string) => {
    setInspectedServiceId(serviceId);
  }, []);

  const closeInspectedCatalogueService = useCallback(() => {
    setInspectedServiceId(null);
  }, []);

  return {
    selectedTemplateIds,
    validation,
    comparison,
    isLimitReached,
    differencesOnly,
    preferredTemplateId,
    contextChangeNotice,
    selectionFeedback,
    inspectedCatalogueService,
    addProgramme,
    removeProgramme,
    toggleProgramme,
    selectTopRecommended,
    clearSelection,
    setDifferencesOnly,
    selectPreferredTemplate,
    inspectCatalogueService,
    closeInspectedCatalogueService,
  };
}
