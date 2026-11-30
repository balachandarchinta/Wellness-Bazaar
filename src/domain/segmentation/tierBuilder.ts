import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { getServicePricingRule } from '../../data/servicePricing';
import type { CatalogueService } from '../../types/catalogue';
import type { CustomisedPackageState } from '../../types/customisation';
import type {
  BenefitTier,
  SegmentedProgrammeState,
  SegmentServiceOverride,
  TierServiceAssignment,
  TierServiceInclusion,
  WorkforceSegment,
} from '../../types/segmentation';

/**
 * Creates a deterministic fingerprint for the Phase 10 customised package so
 * Phase 11 automatically detects upstream edits in Phase 10 without mutating Phase 10.
 */
export function buildPhase10SnapshotKey(state: CustomisedPackageState): string {
  const serviceKey = state.services
    .map(
      (s) =>
        `${s.serviceId}:${s.isMandatory ? '1' : '0'}:${s.deliveryMode}:${s.cadence}:${String(s.participationPercent)}:${String(s.quantity)}`,
    )
    .join('|');
  return `${state.baseTemplateId}::${state.contextFingerprint}::${String(state.durationMonths)}::${String(state.eligibleEmployeeCount)}::${serviceKey}`;
}

export function buildTierServiceAssignment(
  service: CatalogueService,
  inclusion: TierServiceInclusion = 'included',
): TierServiceAssignment {
  const rule = getServicePricingRule(service.id);
  return {
    serviceId: service.id,
    inclusion,
    deliveryMode: service.deliveryModes[0] ?? 'digital',
    cadence: rule?.unit === 'per_event' ? 'quarterly' : 'continuous',
    participationPercent: rule?.defaultParticipationPercent ?? 100,
    quantity: rule?.defaultQuantity ?? 1,
  };
}

export function buildSegmentServiceOverride(
  service: CatalogueService,
  inclusion: TierServiceInclusion = 'included',
): SegmentServiceOverride {
  const rule = getServicePricingRule(service.id);
  return {
    serviceId: service.id,
    inclusion,
    deliveryMode: service.deliveryModes[0] ?? 'digital',
    cadence: rule?.unit === 'per_event' ? 'quarterly' : 'continuous',
    participationPercent: rule?.defaultParticipationPercent ?? 100,
    quantity: rule?.defaultQuantity ?? 1,
  };
}

function pickCatalogueService(
  serviceId: string,
  excludedIds: ReadonlySet<string>,
  catalogueServices: readonly CatalogueService[],
): CatalogueService | null {
  if (excludedIds.has(serviceId)) {
    return null;
  }
  const found = catalogueServices.find(
    (svc) => svc.id === serviceId && svc.status === 'active',
  );
  return found ?? null;
}

/**
 * Constructs editable illustrative default tiers (Essential, Enhanced, Comprehensive)
 * grounded directly in the Phase 10 customised package and active Phase 6 Catalogue.
 */
export function buildDefaultBenefitTiers(
  phase10State: CustomisedPackageState,
  corporateWideIds: ReadonlySet<string>,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): readonly BenefitTier[] {
  const phase10OptionalServices: TierServiceAssignment[] = phase10State.services
    .filter((s) => !s.isMandatory && !corporateWideIds.has(s.serviceId))
    .map((s) => ({
      serviceId: s.serviceId,
      inclusion: 'included' as const,
      deliveryMode: s.deliveryMode,
      cadence: s.cadence,
      participationPercent: s.participationPercent,
      quantity: s.quantity,
    }));

  const enhancedUsedIds = new Set<string>([
    ...corporateWideIds,
    ...phase10OptionalServices.map((s) => s.serviceId),
  ]);

  const enhancedCandidate =
    pickCatalogueService('cat-diag-annual-checkup', enhancedUsedIds, catalogueServices) ??
    pickCatalogueService('cat-pc-gp-teleconsult', enhancedUsedIds, catalogueServices);

  const enhancedServices: TierServiceAssignment[] = [
    ...phase10OptionalServices,
    ...(enhancedCandidate
      ? [buildTierServiceAssignment(enhancedCandidate, 'included')]
      : []),
  ];

  const comprehensiveUsedIds = new Set<string>([
    ...corporateWideIds,
    ...enhancedServices.map((s) => s.serviceId),
  ]);

  const opdUpgrade =
    pickCatalogueService(
      'cat-opd-consult-pharmacy',
      comprehensiveUsedIds,
      catalogueServices,
    ) ??
    pickCatalogueService(
      'cat-pc-specialist-teleconsult',
      comprehensiveUsedIds,
      catalogueServices,
    );

  const gymUpgrade = pickCatalogueService(
    'cat-fit-gym-membership',
    comprehensiveUsedIds,
    catalogueServices,
  );

  const comprehensiveServices: TierServiceAssignment[] = [
    ...enhancedServices,
    ...(opdUpgrade ? [buildTierServiceAssignment(opdUpgrade, 'included')] : []),
    ...(gymUpgrade ? [buildTierServiceAssignment(gymUpgrade, 'optional')] : []),
  ];

  return [
    {
      id: 'tier-essential',
      name: 'Essential',
      description:
        'Illustrative core tier relying on corporate-wide foundational benefits with lean per-employee cost.',
      isIllustrativeDefault: true,
      services: [],
    },
    {
      id: 'tier-enhanced',
      name: 'Enhanced',
      description:
        'Illustrative mid-tier adding preventive or optional programme services on top of the corporate-wide baseline.',
      isIllustrativeDefault: true,
      services: enhancedServices,
    },
    {
      id: 'tier-comprehensive',
      name: 'Comprehensive',
      description:
        'Illustrative full-coverage tier combining preventive, OPD/specialist access, and optional fitness benefits.',
      isIllustrativeDefault: true,
      services: comprehensiveServices,
    },
  ];
}

/**
 * Splits a corporate headcount cleanly into illustrative editable cohorts summing
 * to 100% of the corporate baseline without altering the baseline count.
 */
export function buildDefaultWorkforceSegments(
  corporateWorkforceCount: number,
  tiers: readonly BenefitTier[],
): readonly WorkforceSegment[] {
  const safeTotal = Math.max(1, Math.round(corporateWorkforceCount));
  const essentialId = tiers[0]?.id ?? 'tier-essential';
  const enhancedId = tiers[1]?.id ?? essentialId;
  const comprehensiveId = tiers[2]?.id ?? enhancedId;

  if (safeTotal < 20) {
    return [
      {
        id: 'seg-entire-workforce',
        name: 'Entire Workforce',
        description: 'Unified corporate cohort receiving the selected benefit tier.',
        employeeCount: safeTotal,
        tierId: enhancedId,
        additionalServices: [],
        excludedServiceIds: [],
      },
    ];
  }

  const officeCount = Math.round(safeTotal * 0.65);
  const fieldCount = Math.round(safeTotal * 0.25);
  const leadershipCount = Math.max(1, safeTotal - officeCount - fieldCount);
  const adjustedOfficeCount = safeTotal - fieldCount - leadershipCount;

  return [
    {
      id: 'seg-office-core',
      name: 'Office & Hybrid Workforce',
      description:
        'Illustrative desk-based and hybrid teams across head office and regional hubs.',
      employeeCount: adjustedOfficeCount,
      tierId: enhancedId,
      additionalServices: [],
      excludedServiceIds: [],
    },
    {
      id: 'seg-field-ops',
      name: 'Field & Distributed Staff',
      description:
        'Illustrative mobile, plant, or client-site teams prioritising accessible digital & core support.',
      employeeCount: fieldCount,
      tierId: essentialId,
      additionalServices: [],
      excludedServiceIds: [],
    },
    {
      id: 'seg-management',
      name: 'Management & People Leaders',
      description:
        'Illustrative leadership cohort receiving expanded preventive and OPD/specialist support.',
      employeeCount: leadershipCount,
      tierId: comprehensiveId,
      additionalServices: [],
      excludedServiceIds: [],
    },
  ];
}

/**
 * Builds the initial Phase 11 SegmentedProgrammeState from the frozen Phase 10
 * CustomisedPackageState without mutating Phase 10.
 */
export function buildInitialSegmentedState(
  phase10State: CustomisedPackageState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): SegmentedProgrammeState {
  const corporateWideServices = phase10State.services.filter((s) => s.isMandatory);
  const corporateWideIds = new Set(corporateWideServices.map((s) => s.serviceId));
  const tiers = buildDefaultBenefitTiers(
    phase10State,
    corporateWideIds,
    catalogueServices,
  );
  const segments = buildDefaultWorkforceSegments(
    phase10State.eligibleEmployeeCount,
    tiers,
  );

  return {
    baseTemplateId: phase10State.baseTemplateId,
    contextFingerprint: phase10State.contextFingerprint,
    phase10SnapshotKey: buildPhase10SnapshotKey(phase10State),
    durationMonths: phase10State.durationMonths,
    corporateWorkforceCount: phase10State.eligibleEmployeeCount,
    corporateWideServices,
    tiers,
    segments,
  };
}
