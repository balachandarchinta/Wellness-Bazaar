import type { ProgrammeDurationMonths } from './programmeTemplate';

export type QuotationSourceMode = 'phase10_customised' | 'phase11_segmented';

export type QuotationLifecycleStatus =
  'draft' | 'generated' | 'revised' | 'ready_for_export';

export type QuotationCategoryKey =
  | 'preventive_health'
  | 'consultation_care'
  | 'mental_wellbeing'
  | 'fitness_lifestyle'
  | 'nutrition'
  | 'opd_diagnostics'
  | 'chronic_other';

export interface QuotationCorporateDetails {
  readonly organisationName: string;
  readonly industry: string;
  readonly locationLabel: string;
  readonly totalEmployeeCount: number;
  readonly coveredEmployeeCount: number;
  readonly unallocatedEmployeeCount: number;
  readonly durationMonths: ProgrammeDurationMonths;
  readonly durationLabel: string;
  readonly packageName: string;
  readonly programmeTypeLabel: string;
  readonly objectiveLabels: readonly string[];
}

export interface QuotationBenefitGroup {
  readonly key: QuotationCategoryKey;
  readonly title: string;
  readonly items: readonly {
    readonly serviceId: string;
    readonly name: string;
    readonly shortSummary: string;
    readonly allocationTag: string;
  }[];
}

export interface QuotationServiceRow {
  readonly serialNumber: number;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly coverageDetails: string;
  readonly deliveryLabel: string;
  readonly frequencyLabel: string;
  readonly eligibilityNote: string;
  readonly typeLabel: string;
  readonly inclusionsLabel: string;
  readonly allocationScopeLabel: string;
  readonly isUnpriced: boolean;
}

export interface QuotationServiceGroup {
  readonly groupCode: string; // 'A', 'B', 'C', ...
  readonly key: QuotationCategoryKey;
  readonly title: string;
  readonly rows: readonly QuotationServiceRow[];
}

export interface QuotationValueAddedItem {
  readonly serialNumber: number;
  readonly serviceId: string;
  readonly serviceName: string;
  readonly coverageDetails: string;
  readonly frequencyLabel: string;
  readonly allocationScopeLabel: string;
  readonly isUnpriced: boolean;
}

export interface QuotationSegmentRow {
  readonly segmentId: string;
  readonly segmentName: string;
  readonly tierName: string;
  readonly employeeCount: number;
  readonly sharePercent: number;
  readonly effectiveCostInr: number;
  readonly costPerEmployeeInr: number;
}

export interface QuotationInvestmentSummary {
  readonly totalIndicativeCostInr: number;
  readonly monthlyEstimateInr: number;
  readonly annualisedEstimateInr: number;
  readonly costPerCoveredEmployeeInr: number | null;
  readonly coveredEmployeeCount: number;
  readonly totalWorkforceCount: number;
  readonly costPerParticipatingEmployeeInr: number | null;
  readonly averageParticipatingEmployees: number | null;
  readonly durationMonths: ProgrammeDurationMonths;
  readonly durationLabel: string;
  readonly isEstimateComplete: boolean;
  readonly pricedServiceCount: number;
  readonly unpricedServiceCount: number;
  readonly unpricedServiceNames: readonly string[];
  readonly layerBreakdown?: {
    readonly corporateWideCostInr: number;
    readonly tierSpecificCostInr: number;
    readonly segmentSpecificCostInr: number;
  };
  readonly disclaimer: string;
}

export interface QuotationValueProposition {
  readonly id: string;
  readonly heading: string;
  readonly description: string;
}

/**
 * Immutable snapshot of the programme configuration, inclusions, and indicative pricing
 * at the time a quotation version was generated. Never mutated by presentation edits.
 */
export interface QuotationSnapshot {
  readonly referenceCode: string;
  readonly version: number;
  readonly generatedDateIso: string;
  readonly generatedDateLabel: string;
  readonly sourceMode: QuotationSourceMode;
  readonly sourceFingerprint: string;
  readonly corporate: QuotationCorporateDetails;
  readonly benefitGroups: readonly QuotationBenefitGroup[];
  readonly serviceGroups: readonly QuotationServiceGroup[];
  readonly valueAddedServices: readonly QuotationValueAddedItem[];
  readonly segmentBreakdown: readonly QuotationSegmentRow[];
  readonly investment: QuotationInvestmentSummary;
  readonly defaultExecutiveSummary: string;
  readonly defaultAssumptions: readonly string[];
  readonly defaultExclusions: readonly string[];
  readonly valuePropositions: readonly QuotationValueProposition[];
}

/**
 * Presentation-level editable copy decoupled from immutable snapshot pricing and
 * Phase 10 / Phase 11 source configuration.
 */
export interface QuotationPresentation {
  readonly programmeTitle: string;
  readonly executiveSummary: string;
  readonly organisationDisplayName: string;
  readonly industryDisplay: string;
  readonly locationDisplay: string;
  readonly closingStatement: string;
  readonly assumptions: readonly string[];
  readonly exclusions: readonly string[];
  readonly notes: string;
}

export interface QuotationVersionRecord {
  readonly version: number;
  readonly status: QuotationLifecycleStatus;
  readonly snapshot: QuotationSnapshot;
  readonly presentation: QuotationPresentation;
}
