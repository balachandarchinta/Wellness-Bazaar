import type {
  CoverageComparisonItem,
  EvidenceSufficiency,
  PriorityItem,
  PriorityLevel,
  PriorityTierLabel,
  WorkforceContextAnalysis,
} from '../../types/analysis';
import type { AssessmentData, WellnessObjectiveId } from '../../types/assessment';
import { sanitizeText } from '../inputValidation';

const FOUNDATIONAL_OBJECTIVES = new Set<WellnessObjectiveId>([
  'preventive_screening',
  'general_healthcare',
  'opd_support',
  'mental_wellbeing',
  'fitness_activity',
]);

const PRIORITY_TIER_LABELS: Record<PriorityLevel, PriorityTierLabel> = {
  high: 'Primary priority',
  moderate: 'Secondary priority',
  exploratory: 'Area for further exploration',
};

function hasWorkforceContextSupport(
  objectiveId: WellnessObjectiveId,
  data: AssessmentData,
): string | null {
  if (
    objectiveId === 'fitness_activity' &&
    (data.workforceType === 'desk_based' ||
      data.workforceType === 'manufacturing_operational' ||
      data.workforceType === 'mixed')
  ) {
    return `Aligned with reported ${data.workforceType.replace('_', ' ')} workforce profile`;
  }

  if (
    (objectiveId === 'general_healthcare' || objectiveId === 'opd_support') &&
    (data.locationScope === 'multi' ||
      data.workforceType === 'field_based' ||
      data.workforceType === 'mixed')
  ) {
    return 'Reinforced by multi-location or distributed/field workforce delivery needs';
  }

  if (
    objectiveId === 'mental_wellbeing' &&
    (sanitizeText(data.shiftCharacteristics).length > 0 ||
      data.workforceType === 'desk_based' ||
      data.workforceType === 'mixed')
  ) {
    return 'Supported by reported work-pattern and workplace sustainability context';
  }

  if (
    objectiveId === 'preventive_screening' &&
    Number(data.employeeCount.trim()) >= 100
  ) {
    return 'Well suited to structured periodic rollout at current workforce scale';
  }

  return null;
}

/**
 * Transparent, deterministic, rule-based prioritisation engine.
 * Classifies HR-selected objectives into High (Primary), Moderate (Secondary),
 * or Exploratory without using opaque health scores or inferring clinical risk.
 */
export function generatePriorities(
  data: AssessmentData,
  coverageAnalysis: readonly CoverageComparisonItem[],
  workforce: WorkforceContextAnalysis,
): readonly PriorityItem[] {
  if (coverageAnalysis.length === 0) {
    return [
      {
        id: 'exploratory-no-objectives',
        category: 'Wellness objectives not yet specified',
        priority: 'exploratory',
        tierLabel: PRIORITY_TIER_LABELS.exploratory,
        rationale:
          'No specific wellness objectives were selected during the assessment. Before selecting programme options in later phases, HR should align on 2–3 starting focus areas.',
        supportingInputs: [
          `Employee population: ${workforce.employeeCount.toLocaleString('en-IN')}`,
          'Selected wellness objectives: None',
        ],
        evidenceSufficiency: 'limited',
        limitation:
          'Prioritisation cannot be narrowed until at least one organisational wellness objective is selected.',
      },
    ];
  }

  const totalObjectives = coverageAnalysis.length;
  const isShortDuration = data.programmeDuration === '3_months';
  const isUndecidedBudget = data.budgetMode === 'undecided';
  const additionalPriorities = sanitizeText(data.additionalPriorities);
  const specialRequirements = sanitizeText(data.specialRequirements);

  const items: PriorityItem[] = coverageAnalysis.map((coverage, index) => {
    const supportingInputs: string[] = [
      `Selected in assessment: ${coverage.objectiveLabel}`,
      `Coverage status: ${coverage.statusLabel}`,
    ];

    const workforceCue = hasWorkforceContextSupport(coverage.objectiveId, data);
    if (workforceCue) {
      supportingInputs.push(workforceCue);
    }

    if (coverage.objectiveId === 'other' && additionalPriorities) {
      supportingInputs.push(`Additional priorities note: "${additionalPriorities}"`);
    }

    if (specialRequirements && index === 0) {
      supportingInputs.push('Special rollout constraints noted in assessment');
    }

    let priority: PriorityLevel;
    let rationale: string;
    let evidenceSufficiency: EvidenceSufficiency;
    let limitation: string | undefined;

    if (coverage.objectiveId === 'other') {
      priority = 'exploratory';
      evidenceSufficiency = additionalPriorities ? 'moderate' : 'limited';
      rationale = additionalPriorities
        ? `HR selected "Other" and noted "${additionalPriorities}". Clarify concrete scope and delivery expectations before comparing programme options.`
        : 'HR selected "Other" without additional priority notes. Clarify the specific goal before translating it into programme requirements.';
      limitation = 'Requires HR clarification to map into structured wellness offerings.';
    } else if (coverage.status === 'existing_coverage_indicated') {
      priority = 'moderate';
      evidenceSufficiency = 'strong';
      rationale = `Explicitly selected by HR, with existing coverage indicated (${coverage.matchedExistingProgrammes.join(', ')}). Positioned as a secondary priority focused on evaluating adoption, filling gaps, or complementing current benefits rather than building from scratch.`;
      limitation =
        'Existing benefit quality and employee utilisation are not verified by this assessment.';
    } else if (
      (coverage.status === 'reported_gap' ||
        coverage.status === 'coverage_not_reported') &&
      (totalObjectives <= 3 ||
        (FOUNDATIONAL_OBJECTIVES.has(coverage.objectiveId) &&
          (!isShortDuration || index < 2)))
    ) {
      priority = 'high';
      evidenceSufficiency =
        coverage.status === 'reported_gap' && workforceCue ? 'strong' : 'moderate';
      rationale =
        coverage.status === 'reported_gap'
          ? `Explicitly selected by HR with a reported gap in current coverage. Positioned as a primary priority to anchor the initial wellness programme direction.`
          : `Explicitly selected by HR with no matching existing programme reported. Positioned as a primary priority subject to confirming no unlisted internal coverage exists.`;
      if (isShortDuration && totalObjectives > 3) {
        limitation =
          'A 3-month duration limits how many priorities can be launched simultaneously.';
      } else if (coverage.status === 'coverage_not_reported') {
        limitation =
          'Existing coverage was not reported; confirm internally before finalising scope.';
      }
    } else if (
      coverage.status === 'requires_clarification' &&
      (isUndecidedBudget || totalObjectives > 4)
    ) {
      priority = 'exploratory';
      evidenceSufficiency = 'limited';
      rationale = `Selected by HR, but existing coverage requires clarification (${coverage.matchedExistingProgrammes.join(', ')}) alongside broad scope or undecided budget. Best kept exploratory until overlap and budget guardrails are clarified.`;
      limitation = 'Clarify current benefit overlap and budget before prioritising.';
    } else {
      priority = 'moderate';
      evidenceSufficiency = workforceCue ? 'moderate' : 'limited';
      rationale =
        isShortDuration || totalObjectives > 4
          ? `Selected by HR as part of a broader set of ${String(totalObjectives)} objectives. Positioned as a secondary priority suitable for phased inclusion after core baseline initiatives are established.`
          : `Selected by HR with ${coverage.statusLabel.toLowerCase()}. Positioned as a secondary priority to complement core wellness initiatives as budget and duration allow.`;
      if (isUndecidedBudget) {
        limitation = 'Budget guardrails are not yet decided.';
      }
    }

    return {
      id: `priority-${coverage.objectiveId}`,
      objectiveId: coverage.objectiveId,
      category: coverage.objectiveLabel,
      priority,
      tierLabel: PRIORITY_TIER_LABELS[priority],
      rationale,
      supportingInputs,
      evidenceSufficiency,
      ...(limitation ? { limitation } : {}),
    };
  });

  // Sort deterministically: High -> Moderate -> Exploratory while preserving original order within tier
  const tierOrder: Record<PriorityLevel, number> = {
    high: 0,
    moderate: 1,
    exploratory: 2,
  };

  return [...items].sort((a, b) => tierOrder[a.priority] - tierOrder[b.priority]);
}
