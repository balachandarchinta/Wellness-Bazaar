import type { CatalogueDeliveryMode } from './catalogue';
import type { CustomisedServiceConfig } from './customisation';
import type {
  PackagePricingSummary,
  ServiceCostLineItem,
  ServicePricingStatus,
} from './pricing';
import type { ProgrammeDurationMonths, ScheduleCadence } from './programmeTemplate';

export type ServiceAllocationOrigin =
  | 'corporate_wide'
  | 'tier_included'
  | 'tier_optional'
  | 'segment_specific'
  | 'segment_optional';

export type TierServiceInclusion = 'included' | 'optional';

export interface TierServiceAssignment {
  readonly serviceId: string;
  readonly inclusion: TierServiceInclusion;
  readonly deliveryMode: CatalogueDeliveryMode;
  readonly cadence: ScheduleCadence;
  readonly participationPercent: number;
  readonly quantity: number;
}

export interface BenefitTier {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly isIllustrativeDefault: boolean;
  readonly services: readonly TierServiceAssignment[];
}

export interface SegmentServiceOverride {
  readonly serviceId: string;
  readonly inclusion: TierServiceInclusion;
  readonly deliveryMode: CatalogueDeliveryMode;
  readonly cadence: ScheduleCadence;
  readonly participationPercent: number;
  readonly quantity: number;
}

export interface WorkforceSegment {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly employeeCount: number;
  readonly tierId: string;
  readonly additionalServices: readonly SegmentServiceOverride[];
  readonly excludedServiceIds: readonly string[];
}

export interface SegmentedProgrammeState {
  readonly baseTemplateId: string;
  readonly contextFingerprint: string;
  readonly phase10SnapshotKey: string;
  readonly durationMonths: ProgrammeDurationMonths;
  readonly corporateWorkforceCount: number;
  readonly corporateWideServices: readonly CustomisedServiceConfig[];
  readonly tiers: readonly BenefitTier[];
  readonly segments: readonly WorkforceSegment[];
}

export type WorkforceAllocationStatus =
  'exact' | 'under_allocated' | 'over_allocated' | 'empty';

export interface SegmentationValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
  readonly warnings: readonly string[];
  readonly fieldErrors: Readonly<Record<string, string>>;
  readonly workforceStatus: WorkforceAllocationStatus;
  readonly totalWorkforceCount: number;
  readonly allocatedEmployeeCount: number;
  readonly unallocatedEmployeeCount: number;
  readonly overAllocatedByCount: number;
}

export interface ResolvedSegmentService {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryName: string;
  readonly origin: ServiceAllocationOrigin;
  readonly config: CustomisedServiceConfig;
  readonly coveredByCorporateWide: boolean;
  readonly isExcludedBySegment: boolean;
  readonly lineItem: ServiceCostLineItem | null;
}

export interface SegmentCostSummary {
  readonly segmentId: string;
  readonly segmentName: string;
  readonly description: string;
  readonly tierId: string;
  readonly tierName: string;
  readonly employeeCount: number;
  readonly shareOfWorkforcePercent: number;
  readonly effectiveServices: readonly ResolvedSegmentService[];
  readonly excludedServiceNames: readonly string[];
  readonly tierSpecificCostInr: number;
  readonly segmentSpecificCostInr: number;
  readonly segmentDirectCostInr: number;
  readonly allocatedCorporateWideShareInr: number;
  readonly totalEffectiveCostInr: number;
  readonly directCostPerEmployeeInr: number;
  readonly effectiveCostPerEmployeeInr: number;
  readonly costPerParticipatingEmployeeInr: number | null;
  readonly averageParticipatingEmployees: number | null;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly unpricedServiceNames: readonly string[];
  readonly isEstimateComplete: boolean;
}

export interface TierCostSummary {
  readonly tierId: string;
  readonly tierName: string;
  readonly description: string;
  readonly isIllustrativeDefault: boolean;
  readonly assignedSegmentCount: number;
  readonly assignedEmployeeCount: number;
  readonly shareOfWorkforcePercent: number;
  readonly includedServiceIds: readonly string[];
  readonly optionalServiceIds: readonly string[];
  readonly effectiveDeliveryModes: readonly CatalogueDeliveryMode[];
  readonly coverageAssumptions: readonly string[];
  readonly tierDirectCostInr: number;
  readonly costPerAssignedEmployeeInr: number | null;
  readonly benchmarkCostPerEmployeeInr: number;
  readonly benchmarkSummary: PackagePricingSummary;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly unpricedServiceNames: readonly string[];
  readonly isEstimateComplete: boolean;
}

export interface ServiceCostContribution {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryName: string;
  readonly origins: readonly ServiceAllocationOrigin[];
  readonly coveredEmployeeCount: number;
  readonly coveragePercentOfWorkforce: number;
  readonly totalCostInr: number;
  readonly shareOfConsolidatedCostPercent: number;
  readonly pricingStatus: ServicePricingStatus;
  readonly unpricedReason?: string;
}

export interface ConsolidatedSegmentationSummary {
  readonly durationMonths: ProgrammeDurationMonths;
  readonly corporateWorkforceCount: number;
  readonly allocatedEmployeeCount: number;
  readonly unallocatedEmployeeCount: number;
  readonly allocatedPercentOfWorkforce: number;
  readonly workforceStatus: WorkforceAllocationStatus;
  readonly corporateWideCostInr: number;
  readonly tierSpecificCostInr: number;
  readonly segmentSpecificCostInr: number;
  readonly consolidatedTotalCostInr: number;
  readonly estimatedMonthlyCostInr: number;
  readonly estimatedAnnualCostInr: number;
  readonly costPerAllocatedEmployeeInr: number | null;
  readonly costPerTotalWorkforceEmployeeInr: number;
  readonly costPerParticipatingEmployeeInr: number | null;
  readonly averageParticipatingEmployees: number | null;
  readonly isEstimateComplete: boolean;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly unpricedServiceNames: readonly string[];
  readonly corporateWideLineItems: readonly ServiceCostLineItem[];
  readonly segmentSummaries: readonly SegmentCostSummary[];
  readonly tierSummaries: readonly TierCostSummary[];
  readonly serviceContributions: readonly ServiceCostContribution[];
  readonly originalRecommendedCostInr: number;
  readonly phase10CustomisedCostInr: number;
  readonly deltaVsPhase10Inr: number;
  readonly deltaVsPhase10Percent: number | null;
  readonly disclaimer: string;
}

export type TierComparisonCellStatus =
  'corporate_wide' | 'included' | 'optional' | 'not_included';

export interface TierComparisonServiceRow {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryName: string;
  readonly statusByTierId: Readonly<Record<string, TierComparisonCellStatus>>;
  readonly hasDifference: boolean;
}

export interface TierComparisonSummary {
  readonly tiers: readonly TierCostSummary[];
  readonly sharedServiceNames: readonly string[];
  readonly differentiatingServiceNames: readonly string[];
  readonly serviceRows: readonly TierComparisonServiceRow[];
  readonly disclaimer: string;
}
