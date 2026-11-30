import type { CatalogueCategoryId } from './catalogue';
import type { ProgrammeDurationMonths } from './programmeTemplate';

export type PricingUnit =
  | 'per_employee_per_year'
  | 'per_employee_per_month'
  | 'per_participant_one_time'
  | 'per_participant_per_cycle'
  | 'per_event';

export type CostRecurrenceType =
  | 'monthly_recurring'
  | 'annual_recurring'
  | 'one_time'
  | 'utilisation_based'
  | 'unpriced';

export type ServicePricingStatus = 'priced' | 'unpriced';

export interface ServicePricingRule {
  readonly serviceId: string;
  readonly pricingStatus: ServicePricingStatus;
  readonly unit?: PricingUnit;
  readonly unitLabel: string;
  readonly indicativeRateInr?: number;
  readonly phase6RangeReference?: string;
  readonly recurrenceType: CostRecurrenceType;
  readonly cycleMonths?: number; // Defaults to 12 for per_participant_per_cycle
  readonly defaultParticipationPercent: number;
  readonly defaultQuantity: number;
  readonly supportsParticipationConfig: boolean;
  readonly supportsQuantityConfig: boolean;
  readonly assumptions: readonly string[];
  readonly unpricedReason?: string;
}

export interface ServiceCostLineItem {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryId: CatalogueCategoryId;
  readonly categoryName: string;
  readonly inclusionTier: 'core' | 'optional';
  readonly pricingStatus: ServicePricingStatus;
  readonly recurrenceType: CostRecurrenceType;
  readonly unitLabel: string;
  readonly rateInr: number | null;
  readonly effectiveQuantity: number;
  readonly participatingEmployees: number | null;
  readonly quantityExplanation: string;
  readonly calculationFormula: string;
  readonly monthlyEquivalentInr: number | null;
  readonly annualEquivalentInr: number | null;
  readonly totalDurationCostInr: number | null;
  readonly assumptions: readonly string[];
  readonly unpricedReason?: string;
}

export interface CategoryCostBreakdown {
  readonly categoryId: CatalogueCategoryId;
  readonly categoryName: string;
  readonly totalDurationCostInr: number;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly shareOfPricedTotalPercent: number;
}

export interface RecurrenceCostTotals {
  readonly monthlyRecurringInr: number;
  readonly annualRecurringInr: number;
  readonly oneTimeInr: number;
  readonly utilisationBasedInr: number;
}

export interface PackagePricingSummary {
  readonly durationMonths: ProgrammeDurationMonths;
  readonly eligibleEmployeeCount: number;
  readonly isEstimateComplete: boolean;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly unpricedServiceNames: readonly string[];
  readonly estimatedMonthlyCostInr: number;
  readonly estimatedAnnualCostInr: number;
  readonly estimatedTotalProgrammeCostInr: number;
  readonly costPerEligibleEmployeeInr: number;
  readonly costPerParticipatingEmployeeInr: number | null;
  readonly averageParticipatingEmployees: number | null;
  readonly coreServicesTotalInr: number;
  readonly optionalServicesTotalInr: number;
  readonly recurrenceTotals: RecurrenceCostTotals;
  readonly categoryBreakdown: readonly CategoryCostBreakdown[];
  readonly lineItems: readonly ServiceCostLineItem[];
  readonly disclaimer: string;
}

export interface PricingValidationIssue {
  readonly serviceId?: string;
  readonly field: string;
  readonly message: string;
}
