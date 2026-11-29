import type { WellnessObjectiveId } from './assessment';

export type PriorityLevel = 'high' | 'moderate' | 'exploratory';

export type PriorityTierLabel =
  'Primary priority' | 'Secondary priority' | 'Area for further exploration';

export type EvidenceSufficiency = 'strong' | 'moderate' | 'limited';

export type CoverageStatus =
  | 'existing_coverage_indicated'
  | 'reported_gap'
  | 'coverage_not_reported'
  | 'requires_clarification';

export type CoverageStatusLabel =
  | 'Existing coverage indicated'
  | 'Reported gap'
  | 'Coverage not reported'
  | 'Requires clarification';

export type PopulationBand = 'small' | 'mid_sized' | 'large' | 'enterprise';

export interface WorkforceContextItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly implication: string;
}

export interface WorkforceContextAnalysis {
  readonly employeeCount: number;
  readonly populationBand: PopulationBand;
  readonly populationBandLabel: string;
  readonly providedAttributes: readonly WorkforceContextItem[];
  readonly missingAttributes: readonly string[];
}

export interface PriorityItem {
  readonly id: string;
  readonly objectiveId?: WellnessObjectiveId;
  readonly category: string;
  readonly priority: PriorityLevel;
  readonly tierLabel: PriorityTierLabel;
  readonly rationale: string;
  readonly supportingInputs: readonly string[];
  readonly evidenceSufficiency: EvidenceSufficiency;
  readonly limitation?: string;
}

export interface CoverageComparisonItem {
  readonly objectiveId: WellnessObjectiveId;
  readonly objectiveLabel: string;
  readonly matchedExistingProgrammes: readonly string[];
  readonly status: CoverageStatus;
  readonly statusLabel: CoverageStatusLabel;
  readonly explanation: string;
}

export interface ExistingProgrammeContext {
  readonly reportedProgrammes: readonly string[];
  readonly notes: string | null;
  readonly claritySummary: string;
}

export interface ConstraintAnalysisItem {
  readonly id: string;
  readonly dimension: string;
  readonly capturedValue: string;
  readonly designImplication: string;
}

export interface PlanningConsideration {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
  readonly groundedIn: string;
}

export interface AnalysisLimitation {
  readonly id: string;
  readonly title: string;
  readonly detail: string;
}

export interface ExecutiveSummary {
  readonly organisationLabel: string;
  readonly workforceSizeLabel: string;
  readonly programmeDirection: string;
  readonly narrativeParagraphs: readonly string[];
}

export interface WellnessNeedsProfile {
  readonly executiveSummary: ExecutiveSummary;
  readonly workforceContext: WorkforceContextAnalysis;
  readonly priorities: readonly PriorityItem[];
  readonly primaryPriorities: readonly PriorityItem[];
  readonly secondaryPriorities: readonly PriorityItem[];
  readonly exploratoryAreas: readonly PriorityItem[];
  readonly coverageAnalysis: readonly CoverageComparisonItem[];
  readonly existingProgrammeContext: ExistingProgrammeContext;
  readonly constraints: readonly ConstraintAnalysisItem[];
  readonly planningConsiderations: readonly PlanningConsideration[];
  readonly limitations: readonly AnalysisLimitation[];
}
