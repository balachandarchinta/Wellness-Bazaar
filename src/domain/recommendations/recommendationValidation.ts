import type { WellnessNeedsProfile } from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import type {
  RecommendationClassification,
  RecommendationValidationResult,
} from '../../types/recommendation';
import { sanitizeText } from '../inputValidation';

export const MAX_RECOMMENDATION_SEARCH_LENGTH = 120;

const VALID_CLASSIFICATIONS = new Set<string>([
  'strong_alignment',
  'good_alignment',
  'partial_alignment',
  'requires_clarification',
]);

export function sanitizeRecommendationSearchQuery(rawQuery: string): string {
  return sanitizeText(rawQuery).slice(0, MAX_RECOMMENDATION_SEARCH_LENGTH);
}

export function isValidRecommendationClassification(
  value: string,
): value is RecommendationClassification {
  return VALID_CLASSIFICATIONS.has(value);
}

/**
 * Validates that confirmed corporate assessment and needs profile inputs are
 * structurally present before generating recommendations.
 */
export function validateRecommendationInputs(
  assessmentData: AssessmentData | null,
  profile: WellnessNeedsProfile | null,
): RecommendationValidationResult {
  const errors: string[] = [];

  if (!assessmentData) {
    errors.push('Confirmed corporate wellness assessment data is required.');
  } else {
    const employeeCount = Number(assessmentData.employeeCount.trim());
    if (!Number.isInteger(employeeCount) || employeeCount < 1) {
      errors.push('A valid positive employee count is required in the assessment.');
    }
  }

  if (!profile) {
    errors.push('Confirmed Wellness Needs Profile is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Builds a deterministic fingerprint for the confirmed assessment and needs profile
 * so stale recommendation runs are detected immediately upon edits.
 */
export function computeRecommendationContextFingerprint(
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
): string {
  return JSON.stringify({
    organisationName: sanitizeText(assessmentData.organisationName),
    industry: sanitizeText(assessmentData.industry),
    employeeCount: assessmentData.employeeCount.trim(),
    locationScope: assessmentData.locationScope,
    locationCount: assessmentData.locationCount.trim(),
    workforceType: assessmentData.workforceType,
    workforceTypeOther: sanitizeText(assessmentData.workforceTypeOther),
    ageDistribution: sanitizeText(assessmentData.ageDistribution),
    workforceDistribution: sanitizeText(assessmentData.workforceDistribution),
    shiftCharacteristics: sanitizeText(assessmentData.shiftCharacteristics),
    wellnessObjectives: assessmentData.wellnessObjectives,
    additionalPriorities: sanitizeText(assessmentData.additionalPriorities),
    existingProgrammes: assessmentData.existingProgrammes,
    existingProgrammeNotes: sanitizeText(assessmentData.existingProgrammeNotes),
    budgetMode: assessmentData.budgetMode,
    budgetMinInr: assessmentData.budgetMinInr.trim(),
    budgetMaxInr: assessmentData.budgetMaxInr.trim(),
    programmeDuration: assessmentData.programmeDuration,
    specialRequirements: sanitizeText(assessmentData.specialRequirements),
    primaryPriorityIds: profile.primaryPriorities.map((item) => item.id),
    secondaryPriorityIds: profile.secondaryPriorities.map((item) => item.id),
    coverageSummary: profile.coverageAnalysis.map(
      (item) => `${item.objectiveId}:${item.status}`,
    ),
  });
}
