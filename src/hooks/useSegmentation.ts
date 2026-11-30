import { useCallback, useMemo, useRef, useState } from 'react';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { SERVICE_PRICING_RULES } from '../data/servicePricing';
import { buildOptionalServiceConfig } from '../domain/customisation/customisationEngine';
import {
  buildTierComparison,
  calculateSegmentedProgrammeCost,
} from '../domain/segmentation/segmentationCostEngine';
import {
  MAX_SEGMENTS,
  MAX_TIERS,
  validateSegmentedProgramme,
} from '../domain/segmentation/segmentationValidation';
import { getAvailableCorporateWideServices } from '../domain/segmentation/serviceAllocation';
import {
  buildInitialSegmentedState,
  buildPhase10SnapshotKey,
  buildSegmentServiceOverride,
  buildTierServiceAssignment,
} from '../domain/segmentation/tierBuilder';
import type { CatalogueDeliveryMode, CatalogueService } from '../types/catalogue';
import type { CustomisedPackageState } from '../types/customisation';
import type { PackagePricingSummary } from '../types/pricing';
import type { ScheduleCadence } from '../types/programmeTemplate';
import type { ProgrammeRecommendation } from '../types/recommendation';
import type {
  ConsolidatedSegmentationSummary,
  SegmentationValidationResult,
  SegmentedProgrammeState,
  TierComparisonSummary,
  TierServiceInclusion,
} from '../types/segmentation';

export interface SegmentPatch {
  readonly name?: string;
  readonly description?: string;
  readonly employeeCount?: number;
  readonly tierId?: string;
}

export interface TierPatch {
  readonly name?: string;
  readonly description?: string;
}

export interface ServiceAllocationPatch {
  readonly inclusion?: TierServiceInclusion;
  readonly deliveryMode?: CatalogueDeliveryMode;
  readonly cadence?: ScheduleCadence;
  readonly participationPercent?: number;
  readonly quantity?: number;
}

export interface UseSegmentationResult {
  readonly preferredRecommendation: ProgrammeRecommendation | null;
  readonly state: SegmentedProgrammeState | null;
  readonly validation: SegmentationValidationResult;
  readonly consolidated: ConsolidatedSegmentationSummary | null;
  readonly tierComparison: TierComparisonSummary | null;
  readonly availableCorporateServices: readonly CatalogueService[];
  readonly hasCustomChanges: boolean;
  readonly actionFeedback: string | null;
  readonly staleResetNotice: string | null;
  readonly inspectedCatalogueService: CatalogueService | null;
  readonly addSegment: (
    name: string,
    description: string,
    employeeCount: number,
    tierId: string,
  ) => boolean;
  readonly updateSegment: (segmentId: string, patch: SegmentPatch) => void;
  readonly removeSegment: (segmentId: string) => boolean;
  readonly applyEntireWorkforcePreset: () => void;
  readonly addSegmentService: (
    segmentId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => boolean;
  readonly updateSegmentService: (
    segmentId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly removeSegmentService: (segmentId: string, serviceId: string) => void;
  readonly toggleSegmentExclusion: (segmentId: string, serviceId: string) => void;
  readonly addTier: (name: string, description: string) => boolean;
  readonly updateTier: (tierId: string, patch: TierPatch) => void;
  readonly removeTier: (tierId: string) => boolean;
  readonly addTierService: (
    tierId: string,
    serviceId: string,
    inclusion?: TierServiceInclusion,
  ) => boolean;
  readonly updateTierService: (
    tierId: string,
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly removeTierService: (tierId: string, serviceId: string) => void;
  readonly addCorporateWideService: (serviceId: string) => boolean;
  readonly updateCorporateWideService: (
    serviceId: string,
    patch: ServiceAllocationPatch,
  ) => void;
  readonly removeCorporateWideService: (serviceId: string) => boolean;
  readonly resetSegmentation: () => void;
  readonly inspectCatalogueService: (serviceId: string) => void;
  readonly closeInspectedCatalogueService: () => void;
}

const EMPTY_VALIDATION: SegmentationValidationResult = {
  isValid: false,
  errors: ['Complete Phase 10 package customisation before configuring segments.'],
  warnings: [],
  fieldErrors: {},
  workforceStatus: 'empty',
  totalWorkforceCount: 0,
  allocatedEmployeeCount: 0,
  unallocatedEmployeeCount: 0,
  overAllocatedByCount: 0,
};

/**
 * Manages session-only Phase 11 Workforce Segmentation & Tiered Offerings state.
 * Never mutates Phase 10 state and automatically resets stale segmentation edits
 * whenever Phase 3/4 context, Phase 9 selection, or Phase 10 customisations change.
 */
export function useSegmentation(
  preferredRecommendation: ProgrammeRecommendation | null,
  phase10State: CustomisedPackageState | null,
  originalBaselinePricing: PackagePricingSummary | null,
  phase10CustomisedPricing: PackagePricingSummary | null,
): UseSegmentationResult {
  const [draftState, setDraftState] = useState<SegmentedProgrammeState | null>(null);
  const [scopedFeedback, setScopedFeedback] = useState<{
    readonly key: string;
    readonly message: string;
  } | null>(null);
  const [inspectedServiceId, setInspectedServiceId] = useState<string | null>(null);
  const idCounterRef = useRef(1);

  const initialBaseline = useMemo<SegmentedProgrammeState | null>(() => {
    if (!preferredRecommendation || !phase10State) {
      return null;
    }
    return buildInitialSegmentedState(phase10State, CATALOGUE_SERVICES);
  }, [preferredRecommendation, phase10State]);

  const activeSnapshotKey = useMemo(() => {
    if (!phase10State) {
      return null;
    }
    return buildPhase10SnapshotKey(phase10State);
  }, [phase10State]);

  const isDraftMatchingBaseline =
    draftState !== null &&
    initialBaseline !== null &&
    activeSnapshotKey !== null &&
    draftState.phase10SnapshotKey === activeSnapshotKey;

  const staleResetNotice = useMemo(() => {
    if (!draftState || !initialBaseline || isDraftMatchingBaseline) {
      return null;
    }
    if (draftState.contextFingerprint !== initialBaseline.contextFingerprint) {
      return 'Your confirmed Assessment or Needs Profile changed. Workforce segmentation was reset to align with the updated corporate baseline.';
    }
    if (draftState.baseTemplateId !== initialBaseline.baseTemplateId) {
      return 'Switched to a new preferred programme. Workforce segmentation has been initialised from the newly selected template.';
    }
    return 'Your Phase 10 customised package changed. Workforce segmentation was refreshed to reflect the updated Phase 10 baseline.';
  }, [draftState, initialBaseline, isDraftMatchingBaseline]);

  const state = isDraftMatchingBaseline ? draftState : initialBaseline;
  const hasCustomChanges = isDraftMatchingBaseline;

  const actionFeedback =
    scopedFeedback && activeSnapshotKey && scopedFeedback.key === activeSnapshotKey
      ? scopedFeedback.message
      : null;

  const setActionFeedback = useCallback(
    (message: string | null) => {
      if (!message || !activeSnapshotKey) {
        setScopedFeedback(null);
        return;
      }
      setScopedFeedback({ key: activeSnapshotKey, message });
    },
    [activeSnapshotKey],
  );

  const commitDraft = useCallback(
    (updater: (current: SegmentedProgrammeState) => SegmentedProgrammeState) => {
      if (!state) {
        return;
      }
      setDraftState(updater(state));
    },
    [state],
  );

  const validation = useMemo<SegmentationValidationResult>(() => {
    if (!state) {
      return EMPTY_VALIDATION;
    }
    return validateSegmentedProgramme(state, CATALOGUE_SERVICES);
  }, [state]);

  const consolidated = useMemo<ConsolidatedSegmentationSummary | null>(() => {
    if (!state || !originalBaselinePricing || !phase10CustomisedPricing) {
      return null;
    }
    return calculateSegmentedProgrammeCost(
      state,
      originalBaselinePricing.estimatedTotalProgrammeCostInr,
      phase10CustomisedPricing.estimatedTotalProgrammeCostInr,
      CATALOGUE_SERVICES,
      SERVICE_PRICING_RULES,
    );
  }, [state, originalBaselinePricing, phase10CustomisedPricing]);

  const tierComparison = useMemo<TierComparisonSummary | null>(() => {
    if (!state || !consolidated) {
      return null;
    }
    return buildTierComparison(state, consolidated, CATALOGUE_SERVICES);
  }, [state, consolidated]);

  const availableCorporateServices = useMemo<readonly CatalogueService[]>(() => {
    if (!state) {
      return [];
    }
    return getAvailableCorporateWideServices(state, CATALOGUE_SERVICES);
  }, [state]);

  const inspectedCatalogueService = useMemo(
    () =>
      inspectedServiceId
        ? (CATALOGUE_SERVICES.find((svc) => svc.id === inspectedServiceId) ?? null)
        : null,
    [inspectedServiceId],
  );

  const nextId = useCallback((prefix: string): string => {
    idCounterRef.current += 1;
    return `${prefix}-${String(idCounterRef.current)}`;
  }, []);

  // Segment CRUD
  const addSegment = useCallback(
    (
      name: string,
      description: string,
      employeeCount: number,
      tierId: string,
    ): boolean => {
      if (!state) {
        return false;
      }
      if (state.segments.length >= MAX_SEGMENTS) {
        setActionFeedback(
          `Maximum of ${String(MAX_SEGMENTS)} workforce segments reached.`,
        );
        return false;
      }
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        setActionFeedback('Enter a segment name with at least 2 characters.');
        return false;
      }
      const fallbackTierId = state.tiers[0]?.id ?? '';
      const resolvedTierId = state.tiers.some((t) => t.id === tierId)
        ? tierId
        : fallbackTierId;

      const id = nextId('seg-custom');
      commitDraft((curr) => ({
        ...curr,
        segments: [
          ...curr.segments,
          {
            id,
            name: trimmedName,
            description: description.trim() || 'Custom corporate workforce cohort.',
            employeeCount: Math.max(1, Math.round(employeeCount)),
            tierId: resolvedTierId,
            additionalServices: [],
            excludedServiceIds: [],
          },
        ],
      }));
      setActionFeedback(`Added workforce segment "${trimmedName}".`);
      return true;
    },
    [state, nextId, commitDraft, setActionFeedback],
  );

  const updateSegment = useCallback(
    (segmentId: string, patch: SegmentPatch) => {
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.map((seg) =>
          seg.id === segmentId ? { ...seg, ...patch } : seg,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const removeSegment = useCallback(
    (segmentId: string): boolean => {
      if (!state) {
        return false;
      }
      if (state.segments.length <= 1) {
        setActionFeedback(
          'At least one workforce segment is required. Edit its headcount or use "Entire Workforce" instead.',
        );
        return false;
      }
      const target = state.segments.find((s) => s.id === segmentId);
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.filter((s) => s.id !== segmentId),
      }));
      setActionFeedback(`Removed segment "${target?.name ?? segmentId}".`);
      return true;
    },
    [state, commitDraft, setActionFeedback],
  );

  const applyEntireWorkforcePreset = useCallback(() => {
    if (!state) {
      return;
    }
    const defaultTierId = state.tiers[1]?.id ?? state.tiers[0]?.id ?? 'tier-essential';
    commitDraft((curr) => ({
      ...curr,
      segments: [
        {
          id: 'seg-entire-workforce',
          name: 'Entire Workforce',
          description:
            'Unified organisation-wide workforce cohort receiving a single tier.',
          employeeCount: curr.corporateWorkforceCount,
          tierId: defaultTierId,
          additionalServices: [],
          excludedServiceIds: [],
        },
      ],
    }));
    setActionFeedback(
      `Allocated all ${state.corporateWorkforceCount.toLocaleString('en-IN')} employees to a single "Entire Workforce" segment.`,
    );
  }, [state, commitDraft, setActionFeedback]);

  // Segment-specific service overrides & exclusions
  const addSegmentService = useCallback(
    (
      segmentId: string,
      serviceId: string,
      inclusion: TierServiceInclusion = 'included',
    ): boolean => {
      const svc = CATALOGUE_SERVICES.find(
        (s) => s.id === serviceId && s.status === 'active',
      );
      if (!svc || !state) {
        return false;
      }
      const segment = state.segments.find((s) => s.id === segmentId);
      if (!segment) {
        return false;
      }
      if (segment.additionalServices.some((s) => s.serviceId === serviceId)) {
        setActionFeedback(`"${svc.name}" is already assigned to ${segment.name}.`);
        return false;
      }
      const override = buildSegmentServiceOverride(svc, inclusion);
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.map((seg) =>
          seg.id === segmentId
            ? {
                ...seg,
                excludedServiceIds: seg.excludedServiceIds.filter(
                  (id) => id !== serviceId,
                ),
                additionalServices: [...seg.additionalServices, override],
              }
            : seg,
        ),
      }));
      setActionFeedback(`Added "${svc.name}" to segment "${segment.name}".`);
      return true;
    },
    [state, commitDraft, setActionFeedback],
  );

  const updateSegmentService = useCallback(
    (segmentId: string, serviceId: string, patch: ServiceAllocationPatch) => {
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.map((seg) =>
          seg.id === segmentId
            ? {
                ...seg,
                additionalServices: seg.additionalServices.map((item) =>
                  item.serviceId === serviceId ? { ...item, ...patch } : item,
                ),
              }
            : seg,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const removeSegmentService = useCallback(
    (segmentId: string, serviceId: string) => {
      const svcName =
        CATALOGUE_SERVICES.find((s) => s.id === serviceId)?.name ?? serviceId;
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.map((seg) =>
          seg.id === segmentId
            ? {
                ...seg,
                additionalServices: seg.additionalServices.filter(
                  (item) => item.serviceId !== serviceId,
                ),
              }
            : seg,
        ),
      }));
      setActionFeedback(`Removed segment-specific service "${svcName}".`);
    },
    [commitDraft, setActionFeedback],
  );

  const toggleSegmentExclusion = useCallback(
    (segmentId: string, serviceId: string) => {
      const svcName =
        CATALOGUE_SERVICES.find((s) => s.id === serviceId)?.name ?? serviceId;
      commitDraft((curr) => ({
        ...curr,
        segments: curr.segments.map((seg) => {
          if (seg.id !== segmentId) {
            return seg;
          }
          const isExcluded = seg.excludedServiceIds.includes(serviceId);
          return {
            ...seg,
            excludedServiceIds: isExcluded
              ? seg.excludedServiceIds.filter((id) => id !== serviceId)
              : [...seg.excludedServiceIds, serviceId],
          };
        }),
      }));
      setActionFeedback(`Updated exclusion setting for "${svcName}".`);
    },
    [commitDraft, setActionFeedback],
  );

  // Tier CRUD
  const addTier = useCallback(
    (name: string, description: string): boolean => {
      if (!state) {
        return false;
      }
      if (state.tiers.length >= MAX_TIERS) {
        setActionFeedback(`Maximum of ${String(MAX_TIERS)} benefit tiers reached.`);
        return false;
      }
      const trimmed = name.trim();
      if (trimmed.length < 2) {
        setActionFeedback('Enter a benefit tier name with at least 2 characters.');
        return false;
      }
      const id = nextId('tier-custom');
      commitDraft((curr) => ({
        ...curr,
        tiers: [
          ...curr.tiers,
          {
            id,
            name: trimmed,
            description:
              description.trim() ||
              'Custom benefit tier configured for selected cohorts.',
            isIllustrativeDefault: false,
            services: [],
          },
        ],
      }));
      setActionFeedback(`Created custom benefit tier "${trimmed}".`);
      return true;
    },
    [state, nextId, commitDraft, setActionFeedback],
  );

  const updateTier = useCallback(
    (tierId: string, patch: TierPatch) => {
      commitDraft((curr) => ({
        ...curr,
        tiers: curr.tiers.map((tier) =>
          tier.id === tierId ? { ...tier, ...patch, isIllustrativeDefault: false } : tier,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const removeTier = useCallback(
    (tierId: string): boolean => {
      if (!state) {
        return false;
      }
      if (state.tiers.length <= 1) {
        setActionFeedback('At least one benefit tier must remain configured.');
        return false;
      }
      const remaining = state.tiers.filter((t) => t.id !== tierId);
      const fallbackTierId = remaining[0]?.id ?? '';
      const target = state.tiers.find((t) => t.id === tierId);

      commitDraft((curr) => ({
        ...curr,
        tiers: curr.tiers.filter((t) => t.id !== tierId),
        segments: curr.segments.map((seg) =>
          seg.tierId === tierId ? { ...seg, tierId: fallbackTierId } : seg,
        ),
      }));
      setActionFeedback(
        `Removed tier "${target?.name ?? tierId}". Any segments assigned to it were reassigned to "${remaining[0]?.name ?? 'remaining tier'}".`,
      );
      return true;
    },
    [state, commitDraft, setActionFeedback],
  );

  const addTierService = useCallback(
    (
      tierId: string,
      serviceId: string,
      inclusion: TierServiceInclusion = 'included',
    ): boolean => {
      if (!state) {
        return false;
      }
      const svc = CATALOGUE_SERVICES.find(
        (s) => s.id === serviceId && s.status === 'active',
      );
      if (!svc) {
        return false;
      }
      if (state.corporateWideServices.some((s) => s.serviceId === serviceId)) {
        setActionFeedback(
          `"${svc.name}" is already allocated corporate-wide (skipped to prevent double counting).`,
        );
        return false;
      }
      const tier = state.tiers.find((t) => t.id === tierId);
      if (!tier) {
        return false;
      }
      if (tier.services.some((s) => s.serviceId === serviceId)) {
        setActionFeedback(`"${svc.name}" is already included in tier "${tier.name}".`);
        return false;
      }
      const assignment = buildTierServiceAssignment(svc, inclusion);
      commitDraft((curr) => ({
        ...curr,
        tiers: curr.tiers.map((t) =>
          t.id === tierId
            ? {
                ...t,
                isIllustrativeDefault: false,
                services: [...t.services, assignment],
              }
            : t,
        ),
      }));
      setActionFeedback(`Added "${svc.name}" to tier "${tier.name}".`);
      return true;
    },
    [state, commitDraft, setActionFeedback],
  );

  const updateTierService = useCallback(
    (tierId: string, serviceId: string, patch: ServiceAllocationPatch) => {
      commitDraft((curr) => ({
        ...curr,
        tiers: curr.tiers.map((t) =>
          t.id === tierId
            ? {
                ...t,
                isIllustrativeDefault: false,
                services: t.services.map((item) =>
                  item.serviceId === serviceId ? { ...item, ...patch } : item,
                ),
              }
            : t,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const removeTierService = useCallback(
    (tierId: string, serviceId: string) => {
      const svcName =
        CATALOGUE_SERVICES.find((s) => s.id === serviceId)?.name ?? serviceId;
      commitDraft((curr) => ({
        ...curr,
        tiers: curr.tiers.map((t) =>
          t.id === tierId
            ? {
                ...t,
                isIllustrativeDefault: false,
                services: t.services.filter((item) => item.serviceId !== serviceId),
              }
            : t,
        ),
      }));
      setActionFeedback(`Removed "${svcName}" from tier.`);
    },
    [commitDraft, setActionFeedback],
  );

  // Corporate-wide service controls
  const addCorporateWideService = useCallback(
    (serviceId: string): boolean => {
      if (!state || !preferredRecommendation) {
        return false;
      }
      const svc = CATALOGUE_SERVICES.find(
        (s) => s.id === serviceId && s.status === 'active',
      );
      if (!svc) {
        return false;
      }
      if (state.corporateWideServices.some((s) => s.serviceId === serviceId)) {
        setActionFeedback(`"${svc.name}" is already allocated corporate-wide.`);
        return false;
      }
      const cfg = buildOptionalServiceConfig(svc, preferredRecommendation);
      // Automatically remove duplicates from tier/segment lists so corporate-wide is single source of truth
      commitDraft((curr) => ({
        ...curr,
        corporateWideServices: [...curr.corporateWideServices, cfg],
        tiers: curr.tiers.map((tier) => ({
          ...tier,
          services: tier.services.filter((item) => item.serviceId !== serviceId),
        })),
        segments: curr.segments.map((seg) => ({
          ...seg,
          additionalServices: seg.additionalServices.filter(
            (item) => item.serviceId !== serviceId,
          ),
        })),
      }));
      setActionFeedback(
        `Allocated "${svc.name}" corporate-wide (deduplicated from tiers and segments to avoid double counting).`,
      );
      return true;
    },
    [state, preferredRecommendation, commitDraft, setActionFeedback],
  );

  const updateCorporateWideService = useCallback(
    (serviceId: string, patch: ServiceAllocationPatch) => {
      commitDraft((curr) => ({
        ...curr,
        corporateWideServices: curr.corporateWideServices.map((item) =>
          item.serviceId === serviceId ? { ...item, ...patch } : item,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const removeCorporateWideService = useCallback(
    (serviceId: string): boolean => {
      if (!state) {
        return false;
      }
      const target = state.corporateWideServices.find((s) => s.serviceId === serviceId);
      if (!target) {
        return false;
      }
      if (target.isMandatory) {
        setActionFeedback(
          target.mandatoryReason ??
            'Mandatory template core services stay in the corporate-wide baseline (you may still exclude a specific segment if required).',
        );
        return false;
      }
      const svcName =
        CATALOGUE_SERVICES.find((s) => s.id === serviceId)?.name ?? serviceId;
      commitDraft((curr) => ({
        ...curr,
        corporateWideServices: curr.corporateWideServices.filter(
          (item) => item.serviceId !== serviceId,
        ),
      }));
      setActionFeedback(`Removed "${svcName}" from corporate-wide services.`);
      return true;
    },
    [state, commitDraft, setActionFeedback],
  );

  const resetSegmentation = useCallback(() => {
    setDraftState(null);
    setActionFeedback(
      'Workforce segmentation and tiers reset to Phase 10 baseline defaults.',
    );
  }, [setActionFeedback]);

  const inspectCatalogueService = useCallback((serviceId: string) => {
    setInspectedServiceId(serviceId);
  }, []);

  const closeInspectedCatalogueService = useCallback(() => {
    setInspectedServiceId(null);
  }, []);

  return {
    preferredRecommendation,
    state,
    validation,
    consolidated,
    tierComparison,
    availableCorporateServices,
    hasCustomChanges,
    actionFeedback,
    staleResetNotice,
    inspectedCatalogueService,
    addSegment,
    updateSegment,
    removeSegment,
    applyEntireWorkforcePreset,
    addSegmentService,
    updateSegmentService,
    removeSegmentService,
    toggleSegmentExclusion,
    addTier,
    updateTier,
    removeTier,
    addTierService,
    updateTierService,
    removeTierService,
    addCorporateWideService,
    updateCorporateWideService,
    removeCorporateWideService,
    resetSegmentation,
    inspectCatalogueService,
    closeInspectedCatalogueService,
  };
}
