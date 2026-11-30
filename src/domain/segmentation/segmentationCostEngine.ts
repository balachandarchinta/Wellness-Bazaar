import { CATALOGUE_SERVICES } from '../../data/catalogue';
import {
  PRICING_ESTIMATE_DISCLAIMER,
  SERVICE_PRICING_RULES,
} from '../../data/servicePricing';
import type { CatalogueDeliveryMode, CatalogueService } from '../../types/catalogue';
import type {
  CustomisedPackageState,
  CustomisedServiceConfig,
} from '../../types/customisation';
import type {
  PackagePricingSummary,
  ServiceCostLineItem,
  ServicePricingRule,
} from '../../types/pricing';
import type {
  ConsolidatedSegmentationSummary,
  ResolvedSegmentService,
  SegmentCostSummary,
  SegmentedProgrammeState,
  ServiceAllocationOrigin,
  ServiceCostContribution,
  TierComparisonCellStatus,
  TierComparisonServiceRow,
  TierComparisonSummary,
  TierCostSummary,
} from '../../types/segmentation';
import { getCategoryName } from '../catalogue/catalogueEngine';
import { calculatePackagePricing } from '../pricing/pricingEngine';
import { isValidEligibleEmployeeCount } from '../pricing/pricingValidation';
import { validateSegmentedProgramme } from './segmentationValidation';
import {
  resolveSegmentAllocation,
  tierAssignmentToServiceConfig,
} from './serviceAllocation';

const TIER_BENCHMARK_HEADCOUNT = 100;

function runPhase10Pricing(
  state: SegmentedProgrammeState,
  eligibleEmployeeCount: number,
  services: readonly CustomisedServiceConfig[],
  catalogueServices: readonly CatalogueService[],
  pricingRules: readonly ServicePricingRule[],
): PackagePricingSummary {
  const syntheticPackage: CustomisedPackageState = {
    baseTemplateId: state.baseTemplateId,
    contextFingerprint: state.contextFingerprint,
    durationMonths: state.durationMonths,
    eligibleEmployeeCount: Math.max(1, eligibleEmployeeCount),
    services,
  };
  return calculatePackagePricing(syntheticPackage, catalogueServices, pricingRules);
}

/**
 * Pure, deterministic Phase 11 cost aggregation engine.
 * Reuses Phase 10's `calculatePackagePricing` directly for every priced layer
 * and guarantees zero double counting across corporate-wide, tier-specific,
 * and segment-specific allocations. Never implies coverage for unallocated employees.
 */
export function calculateSegmentedProgrammeCost(
  state: SegmentedProgrammeState,
  originalRecommendedCostInr: number,
  phase10CustomisedCostInr: number,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  pricingRules: readonly ServicePricingRule[] = SERVICE_PRICING_RULES,
): ConsolidatedSegmentationSummary {
  const validation = validateSegmentedProgramme(state, catalogueServices);
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));
  const tierMap = new Map(state.tiers.map((t) => [t.id, t]));
  const totalWorkforce = Math.max(1, state.corporateWorkforceCount);

  // Only valid positive-count segments receive coverage
  const validSegments = state.segments.filter((seg) =>
    isValidEligibleEmployeeCount(seg.employeeCount),
  );
  const allocatedEmployeeCount = validSegments.reduce(
    (sum, seg) => sum + seg.employeeCount,
    0,
  );
  const unallocatedEmployeeCount = Math.max(0, totalWorkforce - allocatedEmployeeCount);
  const allocatedPercentOfWorkforce = Math.round(
    (allocatedEmployeeCount / totalWorkforce) * 100,
  );

  // Track service-level contributions across all layers
  interface MutableServiceContribution {
    serviceId: string;
    serviceName: string;
    categoryName: string;
    origins: Set<ServiceAllocationOrigin>;
    coveredEmployeeCount: number;
    totalCostInr: number;
    pricingStatus: 'priced' | 'unpriced';
    unpricedReason?: string;
  }
  const serviceContribMap = new Map<string, MutableServiceContribution>();

  const recordContribution = (
    lineItem: ServiceCostLineItem,
    origin: ServiceAllocationOrigin,
    coveredCount: number,
  ) => {
    const existing = serviceContribMap.get(lineItem.serviceId) ?? {
      serviceId: lineItem.serviceId,
      serviceName: lineItem.serviceName,
      categoryName: lineItem.categoryName,
      origins: new Set<ServiceAllocationOrigin>(),
      coveredEmployeeCount: 0,
      totalCostInr: 0,
      pricingStatus: lineItem.pricingStatus,
      ...(lineItem.unpricedReason ? { unpricedReason: lineItem.unpricedReason } : {}),
    };
    existing.origins.add(origin);
    existing.coveredEmployeeCount += coveredCount;
    if (lineItem.pricingStatus === 'priced' && lineItem.totalDurationCostInr !== null) {
      existing.totalCostInr += lineItem.totalDurationCostInr;
    } else {
      existing.pricingStatus = 'unpriced';
      if (lineItem.unpricedReason) {
        existing.unpricedReason = lineItem.unpricedReason;
      }
    }
    serviceContribMap.set(lineItem.serviceId, existing);
  };

  // 1. Resolve per-segment allocations
  const allocationBySegmentId = new Map(
    state.segments.map((seg) => [
      seg.id,
      resolveSegmentAllocation(
        seg,
        tierMap.get(seg.tierId),
        state.corporateWideServices,
        catalogueServices,
      ),
    ]),
  );

  // 2. Price Corporate-Wide services ONCE across non-excluding allocated segments
  const corporateWideLineItems: ServiceCostLineItem[] = [];
  const corporateWideLineItemByServiceId = new Map<string, ServiceCostLineItem>();
  const corporateWideCoveredHeadcountByServiceId = new Map<string, number>();
  let corporateWideCostInr = 0;
  let corporateWideAnnualInr = 0;

  for (const corpSvc of state.corporateWideServices) {
    const svc = serviceMap.get(corpSvc.serviceId);
    if (svc?.status !== 'active') {
      continue;
    }
    // Count only allocated employees in segments that do NOT exclude this service
    const coveredHeadcount = validSegments.reduce((sum, seg) => {
      return seg.excludedServiceIds.includes(corpSvc.serviceId)
        ? sum
        : sum + seg.employeeCount;
    }, 0);

    corporateWideCoveredHeadcountByServiceId.set(corpSvc.serviceId, coveredHeadcount);

    if (coveredHeadcount === 0) {
      continue;
    }

    const summary = runPhase10Pricing(
      state,
      coveredHeadcount,
      [corpSvc],
      catalogueServices,
      pricingRules,
    );
    const [lineItem] = summary.lineItems;
    if (!lineItem) {
      continue;
    }

    corporateWideLineItems.push(lineItem);
    corporateWideLineItemByServiceId.set(corpSvc.serviceId, lineItem);

    if (lineItem.pricingStatus === 'priced' && lineItem.totalDurationCostInr !== null) {
      corporateWideCostInr += lineItem.totalDurationCostInr;
      corporateWideAnnualInr +=
        lineItem.annualEquivalentInr ?? lineItem.totalDurationCostInr;
    }
    recordContribution(lineItem, 'corporate_wide', coveredHeadcount);
  }

  // 3. Price Tier-Specific & Segment-Specific services per segment (zero double counting)
  let totalTierSpecificCostInr = 0;
  let totalSegmentSpecificCostInr = 0;
  let totalTierAndSegmentAnnualInr = 0;
  const tierDirectAccumulator = new Map<string, number>();
  const tierAssignedEmpAccumulator = new Map<string, number>();
  const tierAssignedSegCountAccumulator = new Map<string, number>();
  const allUnpricedNames = new Set<string>();
  const allPricedServiceIds = new Set<string>();
  const allUnpricedServiceIds = new Set<string>();

  for (const item of corporateWideLineItems) {
    if (item.pricingStatus === 'priced') {
      allPricedServiceIds.add(item.serviceId);
    } else {
      allUnpricedServiceIds.add(item.serviceId);
      allUnpricedNames.add(item.serviceName);
    }
  }

  const participatingTotalsAcrossSegments: number[] = [];

  const segmentSummaries: SegmentCostSummary[] = state.segments.map((segment) => {
    const tier = tierMap.get(segment.tierId);
    const tierName = tier?.name ?? 'Unassigned tier';
    const plan = allocationBySegmentId.get(segment.id);
    const validCount = isValidEligibleEmployeeCount(segment.employeeCount)
      ? segment.employeeCount
      : 0;

    if (tier) {
      tierAssignedSegCountAccumulator.set(
        tier.id,
        (tierAssignedSegCountAccumulator.get(tier.id) ?? 0) + 1,
      );
      tierAssignedEmpAccumulator.set(
        tier.id,
        (tierAssignedEmpAccumulator.get(tier.id) ?? 0) + validCount,
      );
    }

    // Price tier-specific entries for this segment
    const tierConfigs = plan ? plan.tierSpecificEntries.map((e) => e.config) : [];
    const tierPricing =
      validCount > 0 && tierConfigs.length > 0
        ? runPhase10Pricing(
            state,
            validCount,
            tierConfigs,
            catalogueServices,
            pricingRules,
          )
        : null;

    // Price segment-specific entries for this segment
    const segmentConfigs = plan ? plan.segmentSpecificEntries.map((e) => e.config) : [];
    const segmentPricing =
      validCount > 0 && segmentConfigs.length > 0
        ? runPhase10Pricing(
            state,
            validCount,
            segmentConfigs,
            catalogueServices,
            pricingRules,
          )
        : null;

    const tierLineMap = new Map(
      (tierPricing?.lineItems ?? []).map((item) => [item.serviceId, item]),
    );
    const segLineMap = new Map(
      (segmentPricing?.lineItems ?? []).map((item) => [item.serviceId, item]),
    );

    const tierSpecificCostInr = tierPricing?.estimatedTotalProgrammeCostInr ?? 0;
    const segmentSpecificCostInr = segmentPricing?.estimatedTotalProgrammeCostInr ?? 0;
    const segmentDirectCostInr = tierSpecificCostInr + segmentSpecificCostInr;

    totalTierSpecificCostInr += tierSpecificCostInr;
    totalSegmentSpecificCostInr += segmentSpecificCostInr;
    totalTierAndSegmentAnnualInr +=
      (tierPricing?.estimatedAnnualCostInr ?? 0) +
      (segmentPricing?.estimatedAnnualCostInr ?? 0);

    if (tier) {
      tierDirectAccumulator.set(
        tier.id,
        (tierDirectAccumulator.get(tier.id) ?? 0) + tierSpecificCostInr,
      );
    }

    // Informational pro-rata corporate-wide share for this segment (never added to consolidated total)
    let allocatedCorporateWideShareInr = 0;
    const effectiveServices: ResolvedSegmentService[] = [];
    const segmentUnpricedNames = new Set<string>();
    let segmentPricedCount = 0;
    const segmentParticipatingCounts: number[] = [];

    if (plan) {
      for (const entry of plan.corporateWideEntries) {
        const corpLine = corporateWideLineItemByServiceId.get(entry.serviceId) ?? null;
        if (!entry.isExcludedBySegment && validCount > 0 && corpLine) {
          const totalCoveredForSvc =
            corporateWideCoveredHeadcountByServiceId.get(entry.serviceId) ?? 0;
          if (
            corpLine.pricingStatus === 'priced' &&
            corpLine.totalDurationCostInr !== null &&
            totalCoveredForSvc > 0
          ) {
            allocatedCorporateWideShareInr += Math.round(
              corpLine.totalDurationCostInr * (validCount / totalCoveredForSvc),
            );
            segmentPricedCount += 1;
            if (corpLine.participatingEmployees !== null) {
              segmentParticipatingCounts.push(
                Math.max(
                  1,
                  Math.round(
                    corpLine.participatingEmployees * (validCount / totalCoveredForSvc),
                  ),
                ),
              );
            }
          } else if (corpLine.pricingStatus === 'unpriced') {
            segmentUnpricedNames.add(corpLine.serviceName);
          }
        }

        effectiveServices.push({
          serviceId: entry.serviceId,
          serviceName: entry.serviceName,
          categoryName: entry.categoryName,
          origin: entry.origin,
          config: entry.config,
          coveredByCorporateWide: entry.coveredByCorporateWide,
          isExcludedBySegment: entry.isExcludedBySegment,
          lineItem: entry.isExcludedBySegment ? null : corpLine,
        });
      }

      for (const entry of plan.tierSpecificEntries) {
        const line = tierLineMap.get(entry.serviceId) ?? null;
        if (line) {
          recordContribution(line, entry.origin, validCount);
          if (line.pricingStatus === 'priced') {
            segmentPricedCount += 1;
            allPricedServiceIds.add(line.serviceId);
            if (line.participatingEmployees !== null) {
              segmentParticipatingCounts.push(line.participatingEmployees);
            }
          } else {
            segmentUnpricedNames.add(line.serviceName);
            allUnpricedServiceIds.add(line.serviceId);
            allUnpricedNames.add(line.serviceName);
          }
        }
        effectiveServices.push({
          serviceId: entry.serviceId,
          serviceName: entry.serviceName,
          categoryName: entry.categoryName,
          origin: entry.origin,
          config: entry.config,
          coveredByCorporateWide: false,
          isExcludedBySegment: false,
          lineItem: line,
        });
      }

      for (const entry of plan.segmentSpecificEntries) {
        const line = segLineMap.get(entry.serviceId) ?? null;
        if (line) {
          recordContribution(line, entry.origin, validCount);
          if (line.pricingStatus === 'priced') {
            segmentPricedCount += 1;
            allPricedServiceIds.add(line.serviceId);
            if (line.participatingEmployees !== null) {
              segmentParticipatingCounts.push(line.participatingEmployees);
            }
          } else {
            segmentUnpricedNames.add(line.serviceName);
            allUnpricedServiceIds.add(line.serviceId);
            allUnpricedNames.add(line.serviceName);
          }
        }
        effectiveServices.push({
          serviceId: entry.serviceId,
          serviceName: entry.serviceName,
          categoryName: entry.categoryName,
          origin: entry.origin,
          config: entry.config,
          coveredByCorporateWide: false,
          isExcludedBySegment: false,
          lineItem: line,
        });
      }
    }

    const totalEffectiveCostInr = segmentDirectCostInr + allocatedCorporateWideShareInr;
    const directCostPerEmployeeInr =
      validCount > 0 ? Math.round(segmentDirectCostInr / validCount) : 0;
    const effectiveCostPerEmployeeInr =
      validCount > 0 ? Math.round(totalEffectiveCostInr / validCount) : 0;

    const hasPartialParticipation = segmentParticipatingCounts.some(
      (count) => count < validCount,
    );
    const averageParticipatingEmployees =
      validCount > 0 && hasPartialParticipation && segmentParticipatingCounts.length > 0
        ? Math.max(
            1,
            Math.round(
              segmentParticipatingCounts.reduce((sum, n) => sum + n, 0) /
                segmentParticipatingCounts.length,
            ),
          )
        : null;

    if (averageParticipatingEmployees !== null) {
      participatingTotalsAcrossSegments.push(averageParticipatingEmployees);
    } else if (validCount > 0) {
      participatingTotalsAcrossSegments.push(validCount);
    }

    const costPerParticipatingEmployeeInr =
      averageParticipatingEmployees !== null
        ? Math.round(totalEffectiveCostInr / averageParticipatingEmployees)
        : null;

    return {
      segmentId: segment.id,
      segmentName: segment.name,
      description: segment.description,
      tierId: segment.tierId,
      tierName,
      employeeCount: validCount,
      shareOfWorkforcePercent:
        totalWorkforce > 0 ? Math.round((validCount / totalWorkforce) * 100) : 0,
      effectiveServices,
      excludedServiceNames: plan?.excludedServiceNames ?? [],
      tierSpecificCostInr,
      segmentSpecificCostInr,
      segmentDirectCostInr,
      allocatedCorporateWideShareInr,
      totalEffectiveCostInr,
      directCostPerEmployeeInr,
      effectiveCostPerEmployeeInr,
      costPerParticipatingEmployeeInr,
      averageParticipatingEmployees,
      pricedServiceCount: segmentPricedCount,
      unpricedServiceCount: segmentUnpricedNames.size,
      unpricedServiceNames: Array.from(segmentUnpricedNames),
      isEstimateComplete: segmentUnpricedNames.size === 0,
    };
  });

  // 4. Build Tier Summaries (with benchmark per-employee calculation including corporate-wide foundation)
  const corpIds = new Set(state.corporateWideServices.map((s) => s.serviceId));

  const tierSummaries: TierCostSummary[] = state.tiers.map((tier) => {
    const assignedEmployeeCount = tierAssignedEmpAccumulator.get(tier.id) ?? 0;
    const assignedSegmentCount = tierAssignedSegCountAccumulator.get(tier.id) ?? 0;
    const tierDirectCostInr = tierDirectAccumulator.get(tier.id) ?? 0;

    const nonDuplicatedTierConfigs = tier.services
      .filter((s) => !corpIds.has(s.serviceId))
      .map((s) => tierAssignmentToServiceConfig(s, tier.name));

    const combinedTierConfigs: CustomisedServiceConfig[] = [
      ...state.corporateWideServices,
      ...nonDuplicatedTierConfigs,
    ];

    const benchmarkHeadcount =
      assignedEmployeeCount > 0 ? assignedEmployeeCount : TIER_BENCHMARK_HEADCOUNT;
    const benchmarkSummary = runPhase10Pricing(
      state,
      benchmarkHeadcount,
      combinedTierConfigs,
      catalogueServices,
      pricingRules,
    );

    const deliverySet = new Set<CatalogueDeliveryMode>();
    const coverageAssumptions: string[] = [];
    for (const cfg of combinedTierConfigs) {
      deliverySet.add(cfg.deliveryMode);
      const svc = serviceMap.get(cfg.serviceId);
      if (svc && cfg.participationPercent < 100) {
        coverageAssumptions.push(
          `${svc.name}: ${String(cfg.participationPercent)}% assumed uptake`,
        );
      }
    }

    const includedServiceIds = [
      ...state.corporateWideServices.map((s) => s.serviceId),
      ...tier.services
        .filter((s) => s.inclusion === 'included' && !corpIds.has(s.serviceId))
        .map((s) => s.serviceId),
    ];
    const optionalServiceIds = tier.services
      .filter((s) => s.inclusion === 'optional' && !corpIds.has(s.serviceId))
      .map((s) => s.serviceId);

    return {
      tierId: tier.id,
      tierName: tier.name,
      description: tier.description,
      isIllustrativeDefault: tier.isIllustrativeDefault,
      assignedSegmentCount,
      assignedEmployeeCount,
      shareOfWorkforcePercent:
        totalWorkforce > 0
          ? Math.round((assignedEmployeeCount / totalWorkforce) * 100)
          : 0,
      includedServiceIds,
      optionalServiceIds,
      effectiveDeliveryModes: Array.from(deliverySet),
      coverageAssumptions,
      tierDirectCostInr,
      costPerAssignedEmployeeInr:
        assignedEmployeeCount > 0
          ? Math.round(tierDirectCostInr / assignedEmployeeCount)
          : null,
      benchmarkCostPerEmployeeInr: benchmarkSummary.costPerEligibleEmployeeInr,
      benchmarkSummary,
      pricedServiceCount: benchmarkSummary.pricedServiceCount,
      unpricedServiceCount: benchmarkSummary.unpricedServiceCount,
      unpricedServiceNames: benchmarkSummary.unpricedServiceNames,
      isEstimateComplete: benchmarkSummary.isEstimateComplete,
    };
  });

  // 5. Consolidated corporate totals (guaranteed zero double counting)
  const consolidatedTotalCostInr =
    corporateWideCostInr + totalTierSpecificCostInr + totalSegmentSpecificCostInr;
  const estimatedMonthlyCostInr = Math.round(
    consolidatedTotalCostInr / state.durationMonths,
  );
  const estimatedAnnualCostInr = corporateWideAnnualInr + totalTierAndSegmentAnnualInr;

  const costPerAllocatedEmployeeInr =
    allocatedEmployeeCount > 0
      ? Math.round(consolidatedTotalCostInr / allocatedEmployeeCount)
      : null;
  const costPerTotalWorkforceEmployeeInr = Math.round(
    consolidatedTotalCostInr / totalWorkforce,
  );

  const totalParticipatingEstimate = participatingTotalsAcrossSegments.reduce(
    (sum, n) => sum + n,
    0,
  );
  const hasConsolidatedPartialParticipation =
    allocatedEmployeeCount > 0 &&
    totalParticipatingEstimate > 0 &&
    totalParticipatingEstimate < allocatedEmployeeCount;

  const averageParticipatingEmployees = hasConsolidatedPartialParticipation
    ? totalParticipatingEstimate
    : null;
  const costPerParticipatingEmployeeInr =
    averageParticipatingEmployees !== null
      ? Math.round(consolidatedTotalCostInr / averageParticipatingEmployees)
      : null;

  // 6. Sorted service contributions
  const serviceContributions: ServiceCostContribution[] = Array.from(
    serviceContribMap.values(),
  )
    .map((entry) => ({
      serviceId: entry.serviceId,
      serviceName: entry.serviceName,
      categoryName: entry.categoryName,
      origins: Array.from(entry.origins),
      coveredEmployeeCount: entry.coveredEmployeeCount,
      coveragePercentOfWorkforce: Math.min(
        100,
        Math.round((entry.coveredEmployeeCount / totalWorkforce) * 100),
      ),
      totalCostInr: entry.totalCostInr,
      shareOfConsolidatedCostPercent:
        consolidatedTotalCostInr > 0
          ? Math.round((entry.totalCostInr / consolidatedTotalCostInr) * 100)
          : 0,
      pricingStatus: entry.pricingStatus,
      ...(entry.unpricedReason ? { unpricedReason: entry.unpricedReason } : {}),
    }))
    .sort((a, b) => {
      if (b.totalCostInr !== a.totalCostInr) {
        return b.totalCostInr - a.totalCostInr;
      }
      return a.serviceName.localeCompare(b.serviceName);
    });

  const deltaVsPhase10Inr = consolidatedTotalCostInr - phase10CustomisedCostInr;
  const deltaVsPhase10Percent =
    phase10CustomisedCostInr > 0
      ? Math.round((deltaVsPhase10Inr / phase10CustomisedCostInr) * 100)
      : null;

  return {
    durationMonths: state.durationMonths,
    corporateWorkforceCount: totalWorkforce,
    allocatedEmployeeCount,
    unallocatedEmployeeCount,
    allocatedPercentOfWorkforce,
    workforceStatus: validation.workforceStatus,
    corporateWideCostInr,
    tierSpecificCostInr: totalTierSpecificCostInr,
    segmentSpecificCostInr: totalSegmentSpecificCostInr,
    consolidatedTotalCostInr,
    estimatedMonthlyCostInr,
    estimatedAnnualCostInr,
    costPerAllocatedEmployeeInr,
    costPerTotalWorkforceEmployeeInr,
    costPerParticipatingEmployeeInr,
    averageParticipatingEmployees,
    isEstimateComplete: allUnpricedNames.size === 0,
    pricedServiceCount: allPricedServiceIds.size,
    unpricedServiceCount: allUnpricedServiceIds.size,
    unpricedServiceNames: Array.from(allUnpricedNames),
    corporateWideLineItems,
    segmentSummaries,
    tierSummaries,
    serviceContributions,
    originalRecommendedCostInr,
    phase10CustomisedCostInr,
    deltaVsPhase10Inr,
    deltaVsPhase10Percent,
    disclaimer: PRICING_ESTIMATE_DISCLAIMER,
  };
}

/**
 * Builds an explainable side-by-side comparison across all configured benefit tiers
 * showing overlaps, differences, coverage, delivery modes, and indicative costs.
 */
export function buildTierComparison(
  state: SegmentedProgrammeState,
  consolidated: ConsolidatedSegmentationSummary,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): TierComparisonSummary {
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));
  const corpIds = new Set(state.corporateWideServices.map((s) => s.serviceId));

  const allReferencedIds = new Set<string>(corpIds);
  for (const tier of state.tiers) {
    for (const assignment of tier.services) {
      allReferencedIds.add(assignment.serviceId);
    }
  }

  const sharedServiceNames: string[] = [];
  const differentiatingServiceNames: string[] = [];
  const serviceRows: TierComparisonServiceRow[] = [];

  for (const serviceId of allReferencedIds) {
    const svc = serviceMap.get(serviceId);
    if (svc?.status !== 'active') {
      continue;
    }

    const statusByTierId: Record<string, TierComparisonCellStatus> = {};
    const distinctStatuses = new Set<TierComparisonCellStatus>();

    for (const tier of state.tiers) {
      let cellStatus: TierComparisonCellStatus = 'not_included';
      if (corpIds.has(serviceId)) {
        cellStatus = 'corporate_wide';
      } else {
        const match = tier.services.find((s) => s.serviceId === serviceId);
        if (match) {
          cellStatus = match.inclusion;
        }
      }
      statusByTierId[tier.id] = cellStatus;
      distinctStatuses.add(cellStatus);
    }

    const hasDifference = distinctStatuses.size > 1;
    if (hasDifference) {
      differentiatingServiceNames.push(svc.name);
    } else if (!distinctStatuses.has('not_included')) {
      sharedServiceNames.push(svc.name);
    }

    serviceRows.push({
      serviceId: svc.id,
      serviceName: svc.name,
      categoryName: getCategoryName(svc.categoryId),
      statusByTierId,
      hasDifference,
    });
  }

  serviceRows.sort((a, b) => {
    if (a.hasDifference !== b.hasDifference) {
      return a.hasDifference ? -1 : 1;
    }
    return a.serviceName.localeCompare(b.serviceName);
  });

  return {
    tiers: consolidated.tierSummaries,
    sharedServiceNames: sharedServiceNames.sort((a, b) => a.localeCompare(b)),
    differentiatingServiceNames: differentiatingServiceNames.sort((a, b) =>
      a.localeCompare(b),
    ),
    serviceRows,
    disclaimer:
      'Tier comparisons show illustrative benefit configurations and indicative cost estimates only. They do not represent fixed vendor tiers, clinical outcome guarantees, or ROI claims.',
  };
}
