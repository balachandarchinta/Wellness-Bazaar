import type {
  ExistingProgrammeId,
  ProgrammeDuration,
  WellnessObjectiveId,
} from './assessment';

export type ScenarioId =
  'budget_led' | 'existing_programme' | 'opd_led' | 'preventive_health';

export type ScenarioBudgetMode = 'per_employee_annual' | 'total_programme' | 'undecided';

export type FamilyCoverageMode =
  'employee_only' | 'employee_and_spouse' | 'employee_and_family' | 'undecided';

export type OpdSettlementPreference =
  'cashless_wallet' | 'reimbursement' | 'hybrid' | 'undecided';

export type PreventiveDeliveryPreference =
  'home_collection' | 'diagnostic_centres' | 'onsite_camps' | 'hybrid';

export type PreventiveScreeningObjectiveId =
  | 'baseline_annual_checkup'
  | 'metabolic_lifestyle_panel'
  | 'womens_preventive_care'
  | 'cardiac_age_40_plus'
  | 'eye_dental_screening'
  | 'ergonomic_posture_review';

export interface OpdRequirementFlags {
  readonly consultations: boolean;
  readonly diagnostics: boolean;
  readonly pharmacy: boolean;
  readonly dental: boolean;
  readonly vision: boolean;
  readonly physiotherapy: boolean;
}

export interface BudgetLedScenarioInput {
  readonly organisationLabel: string;
  readonly employeeCount: string;
  readonly budgetMode: ScenarioBudgetMode;
  readonly budgetAmountInr: string;
  readonly programmeDuration: ProgrammeDuration;
  readonly wellnessObjectives: readonly WellnessObjectiveId[];
  readonly locationCount: string;
  readonly workforceDistribution: string;
}

export interface ExistingProgrammeScenarioInput {
  readonly organisationLabel: string;
  readonly employeeCount: string;
  readonly existingProgrammes: readonly ExistingProgrammeId[];
  readonly wellnessObjectives: readonly WellnessObjectiveId[];
  readonly budgetMode: ScenarioBudgetMode;
  readonly budgetAmountInr: string;
  readonly programmeDuration: ProgrammeDuration;
  readonly workforceDistribution: string;
  readonly existingProgrammeDescription: string;
}

export interface OpdLedScenarioInput {
  readonly organisationLabel: string;
  readonly employeeCount: string;
  readonly budgetMode: ScenarioBudgetMode;
  readonly budgetAmountInr: string;
  readonly programmeDuration: ProgrammeDuration;
  readonly opdRequirements: OpdRequirementFlags;
  readonly familyCoverage: FamilyCoverageMode;
  readonly settlementPreference: OpdSettlementPreference;
}

export interface PreventiveHealthScenarioInput {
  readonly organisationLabel: string;
  readonly employeeCount: string;
  readonly screeningObjectives: readonly PreventiveScreeningObjectiveId[];
  readonly programmeDuration: ProgrammeDuration;
  readonly workforceDistribution: string;
  readonly locationCount: string;
  readonly budgetMode: ScenarioBudgetMode;
  readonly budgetAmountInr: string;
  readonly deliveryPreference: PreventiveDeliveryPreference;
  readonly workforceSegments: string;
}

export interface ScenarioInputsMap {
  readonly budget_led: BudgetLedScenarioInput;
  readonly existing_programme: ExistingProgrammeScenarioInput;
  readonly opd_led: OpdLedScenarioInput;
  readonly preventive_health: PreventiveHealthScenarioInput;
}

export interface ScenarioDatasetPreview {
  readonly worksheetName: string;
  readonly filename: string;
  readonly syntheticDisclaimer: string;
  readonly columns: readonly string[];
  readonly rows: readonly Record<string, string>[];
}

export interface ScenarioMetadata {
  readonly id: ScenarioId;
  readonly code: 'Scenario A' | 'Scenario B' | 'Scenario C' | 'Scenario D';
  readonly title: string;
  readonly shortTitle: string;
  readonly purpose: string;
  readonly dataset: ScenarioDatasetPreview;
}

export type ScenarioValidationErrors = Record<string, string>;

export interface ScenarioMetric {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly note?: string;
}

export interface ScenarioCalculationStep {
  readonly id: string;
  readonly label: string;
  readonly formula: string;
  readonly result: string;
}

export interface ScenarioFindingGroup {
  readonly id: string;
  readonly title: string;
  readonly items: readonly string[];
}

export interface ScenarioOutput {
  readonly scenarioId: ScenarioId;
  readonly headlineMetrics: readonly ScenarioMetric[];
  readonly calculationSteps: readonly ScenarioCalculationStep[];
  readonly findings: readonly ScenarioFindingGroup[];
  readonly assumptions: readonly string[];
  readonly clarificationsNeeded: readonly string[];
  readonly limitations: readonly string[];
}

export type ScenarioProcessingResult =
  | { readonly ok: true; readonly output: ScenarioOutput }
  | { readonly ok: false; readonly errors: ScenarioValidationErrors };
