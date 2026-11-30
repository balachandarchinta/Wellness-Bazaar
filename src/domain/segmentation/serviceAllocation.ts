import { CATALOGUE_SERVICES } from '../../data/catalogue';
import type { CatalogueService } from '../../types/catalogue';
import type { CustomisedServiceConfig } from '../../types/customisation';
import type {
  BenefitTier,
  SegmentedProgrammeState,
  SegmentServiceOverride,
  ServiceAllocationOrigin,
  TierServiceAssignment,
  WorkforceSegment,
} from '../../types/segmentation';
import { getCategoryName } from '../catalogue/catalogueEngine';

export interface AllocatedSegmentServiceEntry {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryName: string;
  readonly origin: ServiceAllocationOrigin;
  readonly config: CustomisedServiceConfig;
  readonly coveredByCorporateWide: boolean;
  readonly isExcludedBySegment: boolean;
}

export interface SegmentAllocationPlan {
  readonly segmentId: string;
  readonly corporateWideEntries: readonly AllocatedSegmentServiceEntry[];
  readonly tierSpecificEntries: readonly AllocatedSegmentServiceEntry[];
  readonly segmentSpecificEntries: readonly AllocatedSegmentServiceEntry[];
  readonly excludedServiceNames: readonly string[];
}

export function tierAssignmentToServiceConfig(
  assignment: TierServiceAssignment,
  tierName: string,
): CustomisedServiceConfig {
  return {
    serviceId: assignment.serviceId,
    source: 'catalogue_addon',
    isMandatory: assignment.inclusion === 'included',
    componentRole:
      assignment.inclusion === 'included'
        ? `${tierName} Tier · Included`
        : `${tierName} Tier · Optional`,
    deliveryMode: assignment.deliveryMode,
    cadence: assignment.cadence,
    participationPercent: assignment.participationPercent,
    quantity: assignment.quantity,
  };
}

export function segmentOverrideToServiceConfig(
  override: SegmentServiceOverride,
  segmentName: string,
): CustomisedServiceConfig {
  return {
    serviceId: override.serviceId,
    source: 'catalogue_addon',
    isMandatory: override.inclusion === 'included',
    componentRole:
      override.inclusion === 'included'
        ? `${segmentName} · Segment Specific`
        : `${segmentName} · Segment Optional`,
    deliveryMode: override.deliveryMode,
    cadence: override.cadence,
    participationPercent: override.participationPercent,
    quantity: override.quantity,
  };
}

/**
 * Resolves effective service allocation for a single workforce segment across
 * Corporate-Wide, Benefit Tier, Segment-Specific, and Segment Exclusions.
 * Guarantees zero double counting:
 * - Services covered by corporate-wide (and not excluded) are NEVER duplicated in tier or segment buckets.
 * - Services covered by the segment's tier (and not excluded) are NEVER duplicated in segment-specific bucket.
 * - Excluded services are explicitly tracked and never priced for the segment.
 */
export function resolveSegmentAllocation(
  segment: WorkforceSegment,
  tier: BenefitTier | undefined,
  corporateWideServices: readonly CustomisedServiceConfig[],
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): SegmentAllocationPlan {
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));
  const excludedSet = new Set(segment.excludedServiceIds);
  const activeCorporateWideIds = new Set<string>();
  const activeTierIds = new Set<string>();
  const excludedServiceNames: string[] = [];

  const corporateWideEntries: AllocatedSegmentServiceEntry[] = [];
  for (const corp of corporateWideServices) {
    const svc = serviceMap.get(corp.serviceId);
    if (svc?.status !== 'active') {
      continue;
    }
    const isExcluded = excludedSet.has(corp.serviceId);
    if (isExcluded) {
      excludedServiceNames.push(svc.name);
    } else {
      activeCorporateWideIds.add(corp.serviceId);
    }
    corporateWideEntries.push({
      serviceId: svc.id,
      serviceName: svc.name,
      categoryName: getCategoryName(svc.categoryId),
      origin: 'corporate_wide',
      config: corp,
      coveredByCorporateWide: !isExcluded,
      isExcludedBySegment: isExcluded,
    });
  }

  const tierSpecificEntries: AllocatedSegmentServiceEntry[] = [];
  if (tier) {
    for (const assignment of tier.services) {
      const svc = serviceMap.get(assignment.serviceId);
      if (svc?.status !== 'active') {
        continue;
      }
      // Prevent double counting if already provided corporate-wide
      if (activeCorporateWideIds.has(svc.id)) {
        continue;
      }
      const isExcluded = excludedSet.has(svc.id);
      if (isExcluded) {
        if (!excludedServiceNames.includes(svc.name)) {
          excludedServiceNames.push(svc.name);
        }
        continue;
      }
      if (activeTierIds.has(svc.id)) {
        continue;
      }
      activeTierIds.add(svc.id);

      tierSpecificEntries.push({
        serviceId: svc.id,
        serviceName: svc.name,
        categoryName: getCategoryName(svc.categoryId),
        origin: assignment.inclusion === 'included' ? 'tier_included' : 'tier_optional',
        config: tierAssignmentToServiceConfig(assignment, tier.name),
        coveredByCorporateWide: false,
        isExcludedBySegment: false,
      });
    }
  }

  const segmentSpecificEntries: AllocatedSegmentServiceEntry[] = [];
  const activeSegmentIds = new Set<string>();
  for (const override of segment.additionalServices) {
    const svc = serviceMap.get(override.serviceId);
    if (svc?.status !== 'active') {
      continue;
    }
    // Prevent double counting if already active corporate-wide or via tier
    if (
      activeCorporateWideIds.has(svc.id) ||
      activeTierIds.has(svc.id) ||
      activeSegmentIds.has(svc.id)
    ) {
      continue;
    }
    if (excludedSet.has(svc.id)) {
      if (!excludedServiceNames.includes(svc.name)) {
        excludedServiceNames.push(svc.name);
      }
      continue;
    }
    activeSegmentIds.add(svc.id);

    segmentSpecificEntries.push({
      serviceId: svc.id,
      serviceName: svc.name,
      categoryName: getCategoryName(svc.categoryId),
      origin: override.inclusion === 'included' ? 'segment_specific' : 'segment_optional',
      config: segmentOverrideToServiceConfig(override, segment.name),
      coveredByCorporateWide: false,
      isExcludedBySegment: false,
    });
  }

  return {
    segmentId: segment.id,
    corporateWideEntries,
    tierSpecificEntries,
    segmentSpecificEntries,
    excludedServiceNames,
  };
}

/**
 * Returns active Phase 6 Catalogue services eligible to be added to a specific
 * benefit tier (excluding services already in the tier or already corporate-wide).
 */
export function getAvailableServicesForTier(
  tier: BenefitTier,
  state: SegmentedProgrammeState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): readonly CatalogueService[] {
  const usedIds = new Set<string>([
    ...state.corporateWideServices.map((s) => s.serviceId),
    ...tier.services.map((s) => s.serviceId),
  ]);
  return catalogueServices.filter(
    (svc) => svc.status === 'active' && !usedIds.has(svc.id),
  );
}

/**
 * Returns active Phase 6 Catalogue services eligible to be added as segment-specific
 * services (excluding active corporate-wide, assigned tier, and existing segment overrides).
 */
export function getAvailableServicesForSegment(
  segment: WorkforceSegment,
  state: SegmentedProgrammeState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): readonly CatalogueService[] {
  const tier = state.tiers.find((t) => t.id === segment.tierId);
  const excludedSet = new Set(segment.excludedServiceIds);
  const usedIds = new Set<string>([
    ...state.corporateWideServices
      .filter((s) => !excludedSet.has(s.serviceId))
      .map((s) => s.serviceId),
    ...(tier
      ? tier.services.filter((s) => !excludedSet.has(s.serviceId)).map((s) => s.serviceId)
      : []),
    ...segment.additionalServices.map((s) => s.serviceId),
  ]);
  return catalogueServices.filter(
    (svc) => svc.status === 'active' && !usedIds.has(svc.id),
  );
}

/**
 * Returns active Phase 6 Catalogue services not yet in corporate-wide services.
 */
export function getAvailableCorporateWideServices(
  state: SegmentedProgrammeState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): readonly CatalogueService[] {
  const existingIds = new Set(state.corporateWideServices.map((s) => s.serviceId));
  return catalogueServices.filter(
    (svc) => svc.status === 'active' && !existingIds.has(svc.id),
  );
}
