import type {
  ProgrammeRecommendation,
  RecommendationClassification,
} from './recommendation';

export type ComparisonSelectionStatus = 'empty' | 'insufficient' | 'ready';

export type ComparisonSourceKind =
  'recommendation_fact' | 'catalogue_template_fact' | 'comparison_observation';

export type ComparisonSectionId =
  'overview' | 'alignment' | 'services' | 'compatibility' | 'governance';

export type ServiceInclusionState = 'core' | 'optional' | 'not_included';

export interface ComparisonSelectionValidation {
  readonly validIds: readonly string[];
  readonly removedIds: readonly string[];
  readonly duplicateIdsRemoved: readonly string[];
  readonly exceededLimit: boolean;
  readonly status: ComparisonSelectionStatus;
  readonly notices: readonly string[];
}

export interface ComparisonAddCheck {
  readonly allowed: boolean;
  readonly reason?: string;
}

export interface ComparisonProgrammeColumn {
  readonly templateId: string;
  readonly templateName: string;
  readonly categoryName: string;
  readonly rank: number;
  readonly classification: RecommendationClassification;
  readonly classificationLabel: string;
  readonly overallScore: number | null;
  readonly assessedDimensionCount: number;
  readonly totalDimensionCount: number;
  readonly coreServiceCount: number;
  readonly optionalServiceCount: number;
  readonly recommendation: ProgrammeRecommendation;
}

export interface ComparisonCellValue {
  readonly templateId: string;
  readonly summary: string;
  readonly detailItems?: readonly string[];
  readonly tone?: 'emerald' | 'amber' | 'slate';
  readonly isUnassessed?: boolean;
}

export interface ComparisonRow {
  readonly id: string;
  readonly label: string;
  readonly section: ComparisonSectionId;
  readonly sourceKind: ComparisonSourceKind;
  readonly hasMeaningfulDifference: boolean;
  readonly expandable?: boolean;
  readonly valuesByTemplateId: Readonly<Record<string, ComparisonCellValue>>;
}

export interface ComparisonServiceMatrixRow {
  readonly serviceId: string;
  readonly serviceName: string;
  readonly categoryName: string;
  readonly inclusionByTemplateId: Readonly<Record<string, ServiceInclusionState>>;
  readonly sharedCount: number;
  readonly differsAcrossSelection: boolean;
}

export interface ComparisonOverlapSummary {
  readonly sharedServices: readonly string[];
  readonly sharedObjectives: readonly string[];
  readonly sharedCategories: readonly string[];
  readonly sharedDeliveryModes: readonly string[];
}

export interface ComparisonDifferenceHighlight {
  readonly id: string;
  readonly dimension: string;
  readonly observation: string;
  readonly sourceKind: 'comparison_observation';
}

export interface PackageComparisonModel {
  readonly contextFingerprint: string;
  readonly columns: readonly ComparisonProgrammeColumn[];
  readonly rows: readonly ComparisonRow[];
  readonly serviceMatrix: readonly ComparisonServiceMatrixRow[];
  readonly overlaps: ComparisonOverlapSummary;
  readonly differences: readonly ComparisonDifferenceHighlight[];
  readonly unassessedSummary: readonly string[];
  readonly disclaimer: string;
}
