import { useCallback, useMemo, useState } from 'react';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { SERVICE_PRICING_RULES } from '../data/servicePricing';
import {
  buildBaselinePackageState,
  buildOptionalServiceConfig,
  checkCatalogueServiceEligibility,
  computeCustomisationDiff,
  validateCustomisedPackage,
} from '../domain/customisation/customisationEngine';
import { calculatePackagePricing } from '../domain/pricing/pricingEngine';
import type { AssessmentData } from '../types/assessment';
import type { CatalogueDeliveryMode, CatalogueService } from '../types/catalogue';
import type {
  CustomisationDiffSummary,
  CustomisationValidationResult,
  CustomisedPackageState,
} from '../types/customisation';
import type { PackagePricingSummary } from '../types/pricing';
import type {
  ProgrammeDurationMonths,
  ScheduleCadence,
} from '../types/programmeTemplate';
import type { ProgrammeRecommendation } from '../types/recommendation';

export interface ServiceConfigPatch {
  readonly deliveryMode?: CatalogueDeliveryMode;
  readonly cadence?: ScheduleCadence;
  readonly participationPercent?: number;
  readonly quantity?: number;
}

export interface UseCustomisationResult {
  readonly preferredRecommendation: ProgrammeRecommendation | null;
  readonly baselineState: CustomisedPackageState | null;
  readonly customisedState: CustomisedPackageState | null;
  readonly baselinePricing: PackagePricingSummary | null;
  readonly customisedPricing: PackagePricingSummary | null;
  readonly diff: CustomisationDiffSummary | null;
  readonly validation: CustomisationValidationResult;
  readonly availableCatalogueAddons: readonly CatalogueService[];
  readonly removedTemplateOptionals: readonly CatalogueService[];
  readonly actionFeedback: string | null;
  readonly staleResetNotice: string | null;
  readonly inspectedCatalogueService: CatalogueService | null;
  readonly setDurationMonths: (months: ProgrammeDurationMonths) => void;
  readonly setEligibleEmployeeCount: (count: number) => void;
  readonly addCatalogueService: (serviceId: string) => boolean;
  readonly removeOptionalService: (serviceId: string) => boolean;
  readonly updateServiceConfig: (serviceId: string, patch: ServiceConfigPatch) => void;
  readonly resetCustomisation: () => void;
  readonly inspectCatalogueService: (serviceId: string) => void;
  readonly closeInspectedCatalogueService: () => void;
}

const EMPTY_VALIDATION: CustomisationValidationResult = {
  isValid: false,
  errors: ['Select a preferred programme in Phase 9 before customising.'],
  fieldErrors: {},
};

/**
 * Manages session-only Package Customisation & Indicative Pricing state.
 * Preserves the original Phase 8/9 recommendation as an immutable baseline and
 * automatically resets stale customisations whenever the preferred programme or
 * confirmed corporate assessment context changes.
 */
export function useCustomisation(
  preferredRecommendation: ProgrammeRecommendation | null,
  assessmentData: AssessmentData,
  contextFingerprint: string | null,
): UseCustomisationResult {
  const [draftState, setDraftState] = useState<CustomisedPackageState | null>(null);
  const [scopedFeedback, setScopedFeedback] = useState<{
    readonly key: string;
    readonly message: string;
  } | null>(null);
  const [inspectedServiceId, setInspectedServiceId] = useState<string | null>(null);

  const baselineState = useMemo<CustomisedPackageState | null>(() => {
    if (!preferredRecommendation || !contextFingerprint) {
      return null;
    }
    return buildBaselinePackageState(
      preferredRecommendation,
      assessmentData,
      contextFingerprint,
    );
  }, [preferredRecommendation, assessmentData, contextFingerprint]);

  const activeBaselineKey = baselineState
    ? `${baselineState.baseTemplateId}:${baselineState.contextFingerprint}`
    : null;

  const actionFeedback =
    scopedFeedback && activeBaselineKey && scopedFeedback.key === activeBaselineKey
      ? scopedFeedback.message
      : null;

  const setActionFeedback = useCallback(
    (message: string | null) => {
      if (!message || !activeBaselineKey) {
        setScopedFeedback(null);
        return;
      }
      setScopedFeedback({ key: activeBaselineKey, message });
    },
    [activeBaselineKey],
  );

  // Reconcile draft against active baseline: if template or context changed, discard stale draft cleanly
  const isDraftMatchingBaseline =
    draftState !== null &&
    baselineState !== null &&
    draftState.baseTemplateId === baselineState.baseTemplateId &&
    draftState.contextFingerprint === baselineState.contextFingerprint;

  const staleResetNotice = useMemo(() => {
    if (!draftState || !baselineState || isDraftMatchingBaseline) {
      return null;
    }
    if (draftState.baseTemplateId !== baselineState.baseTemplateId) {
      return 'Switched to a new preferred programme from Package Comparison. Customisation has been initialised from the newly selected template.';
    }
    return 'Your confirmed Assessment or Needs Profile changed. Previous customisation edits were reset to match the updated corporate context.';
  }, [draftState, baselineState, isDraftMatchingBaseline]);

  const customisedState = isDraftMatchingBaseline ? draftState : baselineState;

  const validation = useMemo<CustomisationValidationResult>(() => {
    if (!customisedState || !preferredRecommendation) {
      return EMPTY_VALIDATION;
    }
    return validateCustomisedPackage(
      customisedState,
      preferredRecommendation,
      CATALOGUE_SERVICES,
    );
  }, [customisedState, preferredRecommendation]);

  const baselinePricing = useMemo<PackagePricingSummary | null>(() => {
    if (!baselineState) {
      return null;
    }
    return calculatePackagePricing(
      baselineState,
      CATALOGUE_SERVICES,
      SERVICE_PRICING_RULES,
    );
  }, [baselineState]);

  const customisedPricing = useMemo<PackagePricingSummary | null>(() => {
    if (!customisedState) {
      return null;
    }
    return calculatePackagePricing(
      customisedState,
      CATALOGUE_SERVICES,
      SERVICE_PRICING_RULES,
    );
  }, [customisedState]);

  const diff = useMemo<CustomisationDiffSummary | null>(() => {
    if (!baselineState || !customisedState || !baselinePricing || !customisedPricing) {
      return null;
    }
    return computeCustomisationDiff(
      baselineState,
      customisedState,
      baselinePricing,
      customisedPricing,
      CATALOGUE_SERVICES,
    );
  }, [baselineState, customisedState, baselinePricing, customisedPricing]);

  const removedTemplateOptionals = useMemo<readonly CatalogueService[]>(() => {
    if (!preferredRecommendation || !customisedState) {
      return [];
    }
    const activeIds = new Set(customisedState.services.map((s) => s.serviceId));
    return preferredRecommendation.resolvedTemplate.optionalComponents
      .flatMap((comp) =>
        comp.service && !activeIds.has(comp.component.catalogueServiceId)
          ? [comp.service]
          : [],
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [preferredRecommendation, customisedState]);

  const availableCatalogueAddons = useMemo<readonly CatalogueService[]>(() => {
    if (!customisedState) {
      return [];
    }
    const activeIds = new Set(customisedState.services.map((s) => s.serviceId));
    return CATALOGUE_SERVICES.filter(
      (service) => service.status === 'active' && !activeIds.has(service.id),
    );
  }, [customisedState]);

  const inspectedCatalogueService = useMemo(
    () =>
      inspectedServiceId
        ? (CATALOGUE_SERVICES.find((service) => service.id === inspectedServiceId) ??
          null)
        : null,
    [inspectedServiceId],
  );

  const commitDraft = useCallback(
    (updater: (current: CustomisedPackageState) => CustomisedPackageState) => {
      if (!customisedState) {
        return;
      }
      setDraftState(updater(customisedState));
    },
    [customisedState],
  );

  const setDurationMonths = useCallback(
    (months: ProgrammeDurationMonths) => {
      if (!preferredRecommendation) {
        return;
      }
      if (
        !preferredRecommendation.resolvedTemplate.template.supportedDurations.includes(
          months,
        )
      ) {
        setActionFeedback(
          `Duration (${String(months)} months) is not supported by ${preferredRecommendation.templateName}.`,
        );
        return;
      }
      commitDraft((curr) => ({ ...curr, durationMonths: months }));
      setActionFeedback(null);
    },
    [preferredRecommendation, commitDraft, setActionFeedback],
  );

  const setEligibleEmployeeCount = useCallback(
    (count: number) => {
      commitDraft((curr) => ({ ...curr, eligibleEmployeeCount: count }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const addCatalogueService = useCallback(
    (serviceId: string): boolean => {
      if (!customisedState || !preferredRecommendation) {
        return false;
      }
      const check = checkCatalogueServiceEligibility(
        serviceId,
        customisedState,
        CATALOGUE_SERVICES,
      );
      if (!check.eligible) {
        setActionFeedback(check.reason ?? 'Service cannot be added.');
        return false;
      }
      const service = CATALOGUE_SERVICES.find((s) => s.id === serviceId);
      if (!service) {
        return false;
      }
      const newConfig = buildOptionalServiceConfig(service, preferredRecommendation);
      commitDraft((curr) => ({
        ...curr,
        services: [...curr.services, newConfig],
      }));
      setActionFeedback(`Added "${service.name}" to your customised package.`);
      return true;
    },
    [customisedState, preferredRecommendation, commitDraft, setActionFeedback],
  );

  const removeOptionalService = useCallback(
    (serviceId: string): boolean => {
      if (!customisedState) {
        return false;
      }
      const target = customisedState.services.find((s) => s.serviceId === serviceId);
      if (!target) {
        return false;
      }
      if (target.isMandatory) {
        setActionFeedback(
          target.mandatoryReason ??
            'Mandatory core services cannot be removed from the template.',
        );
        return false;
      }
      const serviceName =
        CATALOGUE_SERVICES.find((s) => s.id === serviceId)?.name ?? serviceId;
      commitDraft((curr) => ({
        ...curr,
        services: curr.services.filter((s) => s.serviceId !== serviceId),
      }));
      setActionFeedback(`Removed optional service "${serviceName}".`);
      return true;
    },
    [customisedState, commitDraft, setActionFeedback],
  );

  const updateServiceConfig = useCallback(
    (serviceId: string, patch: ServiceConfigPatch) => {
      commitDraft((curr) => ({
        ...curr,
        services: curr.services.map((item) =>
          item.serviceId === serviceId ? { ...item, ...patch } : item,
        ),
      }));
      setActionFeedback(null);
    },
    [commitDraft, setActionFeedback],
  );

  const resetCustomisation = useCallback(() => {
    setDraftState(null);
    setActionFeedback('Package reset to the original recommended template composition.');
  }, [setActionFeedback]);

  const inspectCatalogueService = useCallback((serviceId: string) => {
    setInspectedServiceId(serviceId);
  }, []);

  const closeInspectedCatalogueService = useCallback(() => {
    setInspectedServiceId(null);
  }, []);

  return {
    preferredRecommendation,
    baselineState,
    customisedState,
    baselinePricing,
    customisedPricing,
    diff,
    validation,
    availableCatalogueAddons,
    removedTemplateOptionals,
    actionFeedback,
    staleResetNotice,
    inspectedCatalogueService,
    setDurationMonths,
    setEligibleEmployeeCount,
    addCatalogueService,
    removeOptionalService,
    updateServiceConfig,
    resetCustomisation,
    inspectCatalogueService,
    closeInspectedCatalogueService,
  };
}
