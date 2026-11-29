import type { CoverageStatus } from './analysis';
import type { WellnessObjectiveId } from './assessment';
import type { CatalogueDeliveryMode } from './catalogue';
import type {
  ProgrammeDurationMonths,
  ResolvedProgrammeTemplate,
  TemplateCategoryId,
} from './programmeTemplate';

export type RecommendationDimensionId =
  | 'objective_alignment'
  | 'gap_alignment'
  | 'workforce_applicability'
  | 'duration_compatibility'
  | 'delivery_compatibility'
  | 'existing_complementarity';

export type DimensionAssessmentStatus = 'assessed' | 'not_assessed';

export type CompatibilityLevel =
  'compatible' | 'partial' | 'incompatible' | 'not_assessed' | 'requires_clarification';

export type RecommendationClassification =
  'strong_alignment' | 'good_alignment' | 'partial_alignment' | 'requires_clarification';

export type RecommendationStatus = 'recommended' | 'conditional' | 'exploratory';

export interface DimensionScore {
  readonly id: RecommendationDimensionId;
  readonly label: string;
  readonly status: DimensionAssessmentStatus;
  readonly score: number | null; // 0-100 when assessed; null when not_assessed
  readonly weight: number; // Percentage weight (sum across all 6 = 100)
  readonly summary: string;
  readonly evidence: readonly string[];
  readonly explanation: string;
}

export interface ObjectiveAlignmentItem {
  readonly objectiveId: WellnessObjectiveId;
  readonly objectiveLabel: string;
  readonly matchStrength: 'core' | 'optional' | 'unaddressed';
  readonly contributingServiceIds: readonly string[];
  readonly contributingServiceNames: readonly string[];
  readonly coverageStatus: CoverageStatus | 'unknown';
  readonly note: string;
}

export interface ContributingServiceHighlight {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly inclusionTier: 'core' | 'optional';
  readonly componentRole: string;
  readonly reasons: readonly string[];
}

export interface OverlapFinding {
  readonly objectiveLabel: string;
  readonly existingProgrammes: readonly string[];
  readonly overlappingServices: readonly string[];
  readonly status: 'potential_overlap' | 'requires_clarification';
  readonly explanation: string;
}

export interface BudgetAssessmentSummary {
  readonly status: 'not_assessed';
  readonly capturedBudgetContext: string;
  readonly explanation: string;
}

export interface CompatibilityFinding {
  readonly level: CompatibilityLevel;
  readonly label: string;
  readonly explanation: string;
  readonly evidence: readonly string[];
}

export interface SpecialRequirementCheck {
  readonly requirementText: string;
  readonly status: 'addressed' | 'requires_clarification';
  readonly explanation: string;
}

export interface ProgrammeRecommendation {
  readonly templateId: string;
  readonly templateName: string;
  readonly categoryId: TemplateCategoryId;
  readonly rank: number;
  readonly overallScore: number | null; // 0-100 weighted average over assessed dimensions
  readonly assessedDimensionCount: number;
  readonly totalDimensionCount: number;
  readonly classification: RecommendationClassification;
  readonly classificationLabel: string;
  readonly status: RecommendationStatus;
  readonly scoringBreakdown: readonly DimensionScore[];
  readonly rankingExplanation: string;
  readonly shortExplanation: string;
  readonly positiveReasons: readonly string[];
  readonly objectiveAlignments: readonly ObjectiveAlignmentItem[];
  readonly matchedObjectiveLabels: readonly string[];
  readonly unaddressedRequirements: readonly string[];
  readonly contributingServices: readonly ContributingServiceHighlight[];
  readonly workforceCompatibility: CompatibilityFinding;
  readonly durationCompatibility: CompatibilityFinding;
  readonly deliveryCompatibility: CompatibilityFinding;
  readonly existingProgrammeOverlaps: readonly OverlapFinding[];
  readonly addressedGaps: readonly string[];
  readonly constraints: readonly string[];
  readonly uncertainties: readonly string[];
  readonly clarificationsRequired: readonly string[];
  readonly assumptions: readonly string[];
  readonly budgetAssessment: BudgetAssessmentSummary;
  readonly specialRequirementChecks: readonly SpecialRequirementCheck[];
  readonly limitations: readonly string[];
  readonly resolvedTemplate: ResolvedProgrammeTemplate;
}

export interface ExcludedTemplateRecord {
  readonly templateId: string;
  readonly templateName: string;
  readonly reason: string;
}

export interface RecommendationRunResult {
  readonly contextFingerprint: string;
  readonly evaluatedTemplateCount: number;
  readonly recommendedCount: number;
  readonly recommendations: readonly ProgrammeRecommendation[];
  readonly excludedTemplates: readonly ExcludedTemplateRecord[];
  readonly keyFindings: readonly string[];
  readonly scoringMethodologyNote: string;
  readonly disclaimer: string;
}

export interface RecommendationFilterState {
  readonly searchQuery: string;
  readonly categoryId: TemplateCategoryId | 'all';
  readonly durationMonths: ProgrammeDurationMonths | 'all';
  readonly classification: RecommendationClassification | 'all';
  readonly deliveryMode: CatalogueDeliveryMode | 'all';
}

export interface RecommendationValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
}
