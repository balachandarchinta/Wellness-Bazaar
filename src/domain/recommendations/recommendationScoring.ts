import { WELLNESS_OBJECTIVE_OPTIONS } from '../../data/assessment';
import type { WellnessNeedsProfile } from '../../types/analysis';
import type {
  AssessmentData,
  ProgrammeDuration,
  WellnessObjectiveId,
} from '../../types/assessment';
import type { CatalogueCategoryId } from '../../types/catalogue';
import type {
  ProgrammeDurationMonths,
  ResolvedProgrammeTemplate,
  ResolvedTemplateComponent,
  TemplateCategoryId,
} from '../../types/programmeTemplate';
import type {
  BudgetAssessmentSummary,
  CompatibilityFinding,
  ContributingServiceHighlight,
  DimensionScore,
  ObjectiveAlignmentItem,
  OverlapFinding,
  RecommendationClassification,
  RecommendationDimensionId,
  SpecialRequirementCheck,
} from '../../types/recommendation';
import { findOptionLabel } from '../assessmentValidation';
import {
  getDeliveryModeLabel,
  getFamilyApplicabilityLabel,
} from '../catalogue/catalogueEngine';
import { sanitizeText } from '../inputValidation';
import { formatDurationLabel } from '../templates/templateEngine';

/**
 * Documented scoring weights across the 6 explainable recommendation dimensions.
 * Total = 100. Dimensions marked `not_assessed` are excluded from the denominator
 * so missing assessment inputs never artificially penalise templates.
 */
export const DIMENSION_WEIGHTS: Readonly<Record<RecommendationDimensionId, number>> = {
  objective_alignment: 30,
  gap_alignment: 20,
  workforce_applicability: 15,
  delivery_compatibility: 15,
  duration_compatibility: 10,
  existing_complementarity: 10,
};

export const CLASSIFICATION_LABELS: Readonly<
  Record<RecommendationClassification, string>
> = {
  strong_alignment: 'Strong alignment',
  good_alignment: 'Good alignment',
  partial_alignment: 'Partial alignment',
  requires_clarification: 'Requires clarification',
};

export const RECOMMENDATION_SCORING_NOTE =
  'Scores are computed deterministically across six weighted dimensions (Objective Alignment 30%, Programme Gap Alignment 20%, Workforce Applicability 15%, Delivery Compatibility 15%, Duration Compatibility 10%, Existing Programme Complementarity 10%). Dimensions lacking input evidence are marked Not Assessed and excluded from the denominator rather than scored negatively. Budget is always marked Not Assessed until commercial pricing is introduced in later phases.';

export const RECOMMENDATION_DISCLAIMER =
  'Recommendations are deterministic, illustrative planning shortlists derived strictly from your confirmed assessment, Wellness Needs Profile, and sample programme templates. They are not clinical advice, guaranteed suitability predictions, live vendor matches, or commercial quotations.';

interface ObjectiveCapabilityRule {
  readonly catalogueCategories: readonly CatalogueCategoryId[];
  readonly specificServiceIds: readonly string[];
  readonly templateCategories: readonly TemplateCategoryId[];
  readonly requiresFamilyCoverage?: boolean;
  readonly partialNote?: string;
}

/**
 * Controlled, explainable capability mapping linking Phase 3 Wellness Objectives
 * to Phase 6 Catalogue categories/services and Phase 7 Template domains.
 */
export const OBJECTIVE_CAPABILITY_MAP: Readonly<
  Record<WellnessObjectiveId, ObjectiveCapabilityRule>
> = {
  preventive_screening: {
    catalogueCategories: ['diagnostics'],
    specificServiceIds: [
      'cat-diag-annual-checkup',
      'cat-diag-centre-screening',
      'cat-pw-onsite-health-camp',
    ],
    templateCategories: ['preventive_health'],
  },
  general_healthcare: {
    catalogueCategories: ['primary_care'],
    specificServiceIds: [
      'cat-pc-gp-teleconsult',
      'cat-pc-specialist-teleconsult',
      'cat-pc-inclinic-consult',
    ],
    templateCategories: ['everyday_wellness', 'opd_access'],
  },
  opd_support: {
    catalogueCategories: ['opd_services'],
    specificServiceIds: [
      'cat-opd-consult-pharmacy',
      'cat-opd-dental-vision',
      'cat-opd-physio-procedures',
      'cat-opd-vaccination',
      'cat-diag-lab-home',
    ],
    templateCategories: ['opd_access'],
  },
  fitness_activity: {
    catalogueCategories: ['fitness'],
    specificServiceIds: [
      'cat-fit-digital-workouts',
      'cat-fit-gym-membership',
      'cat-dw-habit-platform',
    ],
    templateCategories: ['fitness_lifestyle', 'everyday_wellness'],
  },
  mental_wellbeing: {
    catalogueCategories: ['mental_wellness'],
    specificServiceIds: [
      'cat-mw-eap-counselling',
      'cat-mw-resilience-sessions',
      'cat-dw-meditation-sleep',
    ],
    templateCategories: ['mental_wellness'],
  },
  nutrition: {
    catalogueCategories: ['nutrition_lifestyle'],
    specificServiceIds: ['cat-nl-nutrition-coaching', 'cat-nl-weight-lifestyle'],
    templateCategories: ['fitness_lifestyle', 'everyday_wellness'],
  },
  chronic_management: {
    catalogueCategories: ['chronic_care'],
    specificServiceIds: ['cat-cc-diabetes-hypertension'],
    templateCategories: ['chronic_care_support'],
  },
  womens_health: {
    catalogueCategories: [],
    specificServiceIds: [
      'cat-pc-specialist-teleconsult',
      'cat-diag-centre-screening',
      'cat-pw-awareness-webinars',
    ],
    templateCategories: ['preventive_health', 'opd_access'],
    partialNote:
      'Addressed through specialist access, screening add-ons, or awareness sessions; confirm dedicated women’s health panel inclusions separately.',
  },
  senior_family_health: {
    catalogueCategories: [],
    specificServiceIds: ['cat-cc-elder-care'],
    templateCategories: ['chronic_care_support'],
    requiresFamilyCoverage: true,
  },
  employee_engagement: {
    catalogueCategories: ['digital_wellness', 'preventive_workplace'],
    specificServiceIds: [
      'cat-dw-habit-platform',
      'cat-pw-awareness-webinars',
      'cat-pw-onsite-health-camp',
      'cat-mw-resilience-sessions',
    ],
    templateCategories: ['everyday_wellness', 'fitness_lifestyle'],
  },
  health_awareness: {
    catalogueCategories: ['preventive_workplace'],
    specificServiceIds: [
      'cat-pw-awareness-webinars',
      'cat-pw-onsite-health-camp',
      'cat-mw-resilience-sessions',
    ],
    templateCategories: ['preventive_health', 'mental_wellness'],
  },
  other: {
    catalogueCategories: [],
    specificServiceIds: [],
    templateCategories: [],
    partialNote:
      'Custom "Other" objective requires HR clarification against exact service inclusions.',
  },
};

const ASSESSMENT_DURATION_TO_MONTHS: Readonly<
  Record<ProgrammeDuration, ProgrammeDurationMonths | null>
> = {
  '3_months': 3,
  '6_months': 6,
  '9_months': 9,
  '12_months': 12,
  flexible: null,
};

function matchesComponentToObjective(
  resolvedComponent: ResolvedTemplateComponent,
  objectiveId: WellnessObjectiveId,
): boolean {
  const { service } = resolvedComponent;
  if (!service) {
    return false;
  }
  const rule = OBJECTIVE_CAPABILITY_MAP[objectiveId];
  if (rule.specificServiceIds.includes(service.id)) {
    return true;
  }
  if (rule.catalogueCategories.includes(service.categoryId)) {
    return true;
  }
  if (
    rule.requiresFamilyCoverage &&
    service.familyApplicability === 'employee_and_dependents'
  ) {
    return true;
  }
  return false;
}

function getPriorityWeightForObjective(
  objectiveId: WellnessObjectiveId,
  profile: WellnessNeedsProfile,
): number {
  const priorityItem = profile.priorities.find(
    (item) => item.objectiveId === objectiveId,
  );
  if (!priorityItem) {
    return 1;
  }
  if (priorityItem.priority === 'high') {
    return 2;
  }
  if (priorityItem.priority === 'moderate') {
    return 1.5;
  }
  return 1;
}

export interface ObjectiveEvaluationOutput {
  readonly dimensionScore: DimensionScore;
  readonly alignments: readonly ObjectiveAlignmentItem[];
  readonly contributingServices: readonly ContributingServiceHighlight[];
  readonly matchedCoreObjectiveCount: number;
}

export function evaluateObjectiveAlignment(
  resolved: ResolvedProgrammeTemplate,
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
): ObjectiveEvaluationOutput {
  const objectives = assessmentData.wellnessObjectives;
  if (objectives.length === 0) {
    return {
      dimensionScore: {
        id: 'objective_alignment',
        label: 'Objective Alignment',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.objective_alignment,
        summary: 'No specific corporate wellness objectives selected in assessment.',
        evidence: ['Assessment wellness objectives list is empty.'],
        explanation:
          'Objective alignment cannot be scored until at least one corporate wellness objective is selected in the assessment.',
      },
      alignments: [],
      contributingServices: [],
      matchedCoreObjectiveCount: 0,
    };
  }

  const coverageByObjective = new Map(
    profile.coverageAnalysis.map((item) => [item.objectiveId, item.status]),
  );

  const alignments: ObjectiveAlignmentItem[] = [];
  const serviceReasonsMap = new Map<
    string,
    {
      serviceName: string;
      inclusionTier: 'core' | 'optional';
      componentRole: string;
      reasons: string[];
    }
  >();

  let weightedMatched = 0;
  let totalWeight = 0;
  let matchedCoreObjectiveCount = 0;
  let assessableObjectiveCount = 0;

  for (const objectiveId of objectives) {
    const objectiveLabel = findOptionLabel(WELLNESS_OBJECTIVE_OPTIONS, objectiveId);
    const coverageStatus = coverageByObjective.get(objectiveId) ?? 'unknown';
    const rule = OBJECTIVE_CAPABILITY_MAP[objectiveId];

    if (objectiveId === 'other') {
      alignments.push({
        objectiveId,
        objectiveLabel,
        matchStrength: 'unaddressed',
        contributingServiceIds: [],
        contributingServiceNames: [],
        coverageStatus,
        note: rule.partialNote ?? 'Requires manual clarification.',
      });
      continue;
    }

    assessableObjectiveCount += 1;
    const priorityWeight = getPriorityWeightForObjective(objectiveId, profile);
    totalWeight += priorityWeight;

    const matchingComponents = resolved.resolvedComponents.filter((item) =>
      matchesComponentToObjective(item, objectiveId),
    );
    const coreMatches = matchingComponents.filter(
      (item) => item.component.inclusionTier === 'core',
    );
    const optionalMatches = matchingComponents.filter(
      (item) => item.component.inclusionTier === 'optional',
    );

    const matchStrength: 'core' | 'optional' | 'unaddressed' =
      coreMatches.length > 0
        ? 'core'
        : optionalMatches.length > 0
          ? 'optional'
          : 'unaddressed';

    const categoryBonus = rule.templateCategories.includes(resolved.template.categoryId)
      ? 0.1
      : 0;

    if (matchStrength === 'core') {
      matchedCoreObjectiveCount += 1;
      weightedMatched += priorityWeight * Math.min(1, 0.9 + categoryBonus);
    } else if (matchStrength === 'optional') {
      weightedMatched += priorityWeight * Math.min(0.75, 0.6 + categoryBonus);
    }

    const contributingServiceIds: string[] = [];
    const contributingServiceNames: string[] = [];

    for (const item of matchingComponents) {
      if (!item.service) {
        continue;
      }
      contributingServiceIds.push(item.service.id);
      contributingServiceNames.push(item.service.name);

      const existingEntry = serviceReasonsMap.get(item.service.id);
      const reasonText = `Addresses "${objectiveLabel}" (${item.component.inclusionTier} component)`;
      if (existingEntry) {
        if (!existingEntry.reasons.includes(reasonText)) {
          existingEntry.reasons.push(reasonText);
        }
      } else {
        serviceReasonsMap.set(item.service.id, {
          serviceName: item.service.name,
          inclusionTier: item.component.inclusionTier,
          componentRole: item.component.componentRole,
          reasons: [reasonText],
        });
      }
    }

    const note =
      matchStrength === 'core'
        ? rule.partialNote
          ? `Supported via core component(s): ${contributingServiceNames.join(', ')}. ${rule.partialNote}`
          : `Directly supported by core component(s): ${contributingServiceNames.join(', ')}.`
        : matchStrength === 'optional'
          ? `Supported through optional add-on component(s): ${contributingServiceNames.join(', ')}.`
          : 'Not directly addressed by this template’s catalogue services.';

    alignments.push({
      objectiveId,
      objectiveLabel,
      matchStrength,
      contributingServiceIds,
      contributingServiceNames,
      coverageStatus,
      note,
    });
  }

  const contributingServices: ContributingServiceHighlight[] = Array.from(
    serviceReasonsMap.entries(),
  ).map(([serviceId, info]) => ({
    serviceId,
    serviceName: info.serviceName,
    inclusionTier: info.inclusionTier,
    componentRole: info.componentRole,
    reasons: info.reasons,
  }));

  if (assessableObjectiveCount === 0 || totalWeight === 0) {
    return {
      dimensionScore: {
        id: 'objective_alignment',
        label: 'Objective Alignment',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.objective_alignment,
        summary: 'Only custom ("Other") objectives were provided; clarification needed.',
        evidence: ['No mapped standard corporate wellness objectives selected.'],
        explanation:
          'Custom objectives cannot be mapped automatically without HR clarification.',
      },
      alignments,
      contributingServices,
      matchedCoreObjectiveCount,
    };
  }

  const score = Math.round((weightedMatched / totalWeight) * 100);
  const matchedList = alignments.filter((item) => item.matchStrength !== 'unaddressed');
  const unaddressedList = alignments.filter(
    (item) => item.matchStrength === 'unaddressed' && item.objectiveId !== 'other',
  );

  const evidence: string[] = [];
  if (matchedList.length > 0) {
    evidence.push(
      `Matches ${String(matchedList.length)} of ${String(assessableObjectiveCount)} mapped objective(s): ${matchedList.map((item) => `${item.objectiveLabel} (${item.matchStrength})`).join(', ')}.`,
    );
  }
  if (unaddressedList.length > 0) {
    evidence.push(
      `Does not directly cover: ${unaddressedList.map((item) => item.objectiveLabel).join(', ')}.`,
    );
  }

  return {
    dimensionScore: {
      id: 'objective_alignment',
      label: 'Objective Alignment',
      status: 'assessed',
      score,
      weight: DIMENSION_WEIGHTS.objective_alignment,
      summary: `${String(matchedList.length)} of ${String(assessableObjectiveCount)} corporate objective(s) matched (${String(matchedCoreObjectiveCount)} via core services).`,
      evidence,
      explanation:
        score >= 75
          ? 'Core catalogue components in this template align strongly with your prioritised wellness objectives.'
          : score >= 45
            ? 'This template addresses part of your stated wellness objectives, with remaining priorities either optional or outside its core scope.'
            : 'Few or none of your selected objectives map directly to this template’s services.',
    },
    alignments,
    contributingServices,
    matchedCoreObjectiveCount,
  };
}

export interface GapAlignmentOutput {
  readonly dimensionScore: DimensionScore;
  readonly addressedGaps: readonly string[];
}

export function evaluateGapAlignment(
  alignments: readonly ObjectiveAlignmentItem[],
  profile: WellnessNeedsProfile,
): GapAlignmentOutput {
  const openGapItems = profile.coverageAnalysis.filter(
    (item) => item.status === 'reported_gap' || item.status === 'coverage_not_reported',
  );

  if (openGapItems.length === 0) {
    return {
      dimensionScore: {
        id: 'gap_alignment',
        label: 'Programme Gap Alignment',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.gap_alignment,
        summary: 'No confirmed or unreported objective gaps identified to score.',
        evidence: [
          profile.coverageAnalysis.length === 0
            ? 'No wellness objectives were evaluated for coverage gaps.'
            : 'All selected objectives currently indicate existing coverage or require clarification.',
        ],
        explanation:
          'Gap alignment is marked Not Assessed because no open coverage gaps were confirmed in the Wellness Needs Profile.',
      },
      addressedGaps: [],
    };
  }

  let credit = 0;
  const addressedGaps: string[] = [];
  const unaddressedGaps: string[] = [];

  for (const gap of openGapItems) {
    const alignment = alignments.find((item) => item.objectiveId === gap.objectiveId);
    if (alignment?.matchStrength === 'core') {
      credit += 1;
      addressedGaps.push(`${gap.objectiveLabel} (addressed via core services)`);
    } else if (alignment?.matchStrength === 'optional') {
      credit += 0.6;
      addressedGaps.push(`${gap.objectiveLabel} (addressed via optional add-on)`);
    } else {
      unaddressedGaps.push(gap.objectiveLabel);
    }
  }

  const score = Math.round((credit / openGapItems.length) * 100);
  const evidence: string[] = [];
  if (addressedGaps.length > 0) {
    evidence.push(`Addresses open gap(s): ${addressedGaps.join('; ')}.`);
  }
  if (unaddressedGaps.length > 0) {
    evidence.push(`Leaves gap(s) unaddressed: ${unaddressedGaps.join(', ')}.`);
  }

  return {
    dimensionScore: {
      id: 'gap_alignment',
      label: 'Programme Gap Alignment',
      status: 'assessed',
      score,
      weight: DIMENSION_WEIGHTS.gap_alignment,
      summary: `Addresses ${String(addressedGaps.length)} of ${String(openGapItems.length)} open or unreported coverage gap(s).`,
      evidence,
      explanation:
        addressedGaps.length > 0
          ? 'Template components help close identified wellness coverage gaps from your Phase 4 analysis.'
          : 'This template does not directly address the open coverage gaps flagged in your Wellness Needs Profile.',
    },
    addressedGaps,
  };
}

export interface WorkforceEvaluationOutput {
  readonly dimensionScore: DimensionScore;
  readonly finding: CompatibilityFinding;
}

export function evaluateWorkforceApplicability(
  resolved: ResolvedProgrammeTemplate,
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
): WorkforceEvaluationOutput {
  const { template } = resolved;
  const evidence: string[] = [];
  let score = 70;
  let signalsEvaluated = 0;

  // Workforce type alignment (only if provided)
  if (assessmentData.workforceType !== 'unset') {
    signalsEvaluated += 1;
    const isDigitalCapable =
      template.deliveryModes.includes('digital') ||
      template.deliveryModes.includes('hybrid');
    const isOnsiteOrClinic =
      template.deliveryModes.includes('onsite') ||
      template.deliveryModes.includes('in_clinic');

    if (
      assessmentData.workforceType === 'field_based' ||
      assessmentData.workforceType === 'manufacturing_operational'
    ) {
      if (isDigitalCapable) {
        score += 15;
        evidence.push(
          'Digital/hybrid service delivery supports field or operational staff who cannot easily visit urban clinics.',
        );
      } else if (isOnsiteOrClinic) {
        score -= 10;
        evidence.push(
          'Reliance on in-clinic or on-site attendance may require shift coordination for field or operational staff.',
        );
      }
    } else if (assessmentData.workforceType === 'desk_based') {
      score += 15;
      evidence.push(
        'Template delivery structure aligns well with desk-based corporate teams.',
      );
    } else {
      score += isDigitalCapable ? 15 : 5;
      evidence.push(
        'Mixed workforce profile benefits from flexible digital and multi-channel delivery.',
      );
    }
  }

  // Shift characteristics (only if provided)
  const shiftNotes = sanitizeText(assessmentData.shiftCharacteristics);
  if (shiftNotes.length > 0) {
    signalsEvaluated += 1;
    if (template.deliveryModes.includes('digital')) {
      score += 10;
      evidence.push(
        `Digital/asynchronous components accommodate shift schedules ("${shiftNotes}").`,
      );
    } else {
      score -= 15;
      evidence.push(
        `Fixed-window physical components require scheduling adjustments for shift teams ("${shiftNotes}").`,
      );
    }
  }

  // Family / dependent cue in objectives or special requirements
  const specialLower = sanitizeText(assessmentData.specialRequirements).toLowerCase();
  const wantsFamily =
    assessmentData.wellnessObjectives.includes('senior_family_health') ||
    /\b(family|dependent|dependents|spouse|parent|parents)\b/.test(specialLower);
  if (wantsFamily) {
    signalsEvaluated += 1;
    if (template.familyApplicability === 'employee_and_dependents') {
      score += 15;
      evidence.push(
        `Includes family/dependent applicability (${getFamilyApplicabilityLabel(template.familyApplicability)}).`,
      );
    } else if (template.familyApplicability === 'optional_family_addon') {
      score += 5;
      evidence.push(
        'Supports optional family add-ons; confirm exact dependent eligibility during customisation.',
      );
    } else {
      score -= 20;
      evidence.push(
        'Template is scoped for employees only, which does not directly cover stated family/dependent needs.',
      );
    }
  }

  // Always include headcount context cleanly
  evidence.push(
    `Evaluated for ${profile.executiveSummary.workforceSizeLabel} against template audience: ${template.targetWorkforce}.`,
  );

  if (signalsEvaluated === 0) {
    // Only headcount is known; assess conservatively without inventing constraints
    const conservativeScore = 70;
    const explanation =
      'Headcount is compatible with this template’s target audience, though additional workforce characteristics (role type, shift patterns, distribution) were not supplied.';
    return {
      dimensionScore: {
        id: 'workforce_applicability',
        label: 'Workforce Applicability',
        status: 'assessed',
        score: conservativeScore,
        weight: DIMENSION_WEIGHTS.workforce_applicability,
        summary:
          'Compatible with stated workforce size; detailed workforce traits not supplied.',
        evidence,
        explanation,
      },
      finding: {
        level: 'partial',
        label: 'Compatible (limited workforce detail)',
        explanation,
        evidence,
      },
    };
  }

  const boundedScore = Math.max(25, Math.min(100, score));
  const level =
    boundedScore >= 75
      ? 'compatible'
      : boundedScore >= 50
        ? 'partial'
        : 'requires_clarification';
  const label =
    level === 'compatible'
      ? 'Well suited to workforce profile'
      : level === 'partial'
        ? 'Partially aligned with workforce profile'
        : 'Workforce fit requires clarification';
  const explanation =
    level === 'compatible'
      ? 'Template delivery structure and eligibility fit the confirmed workforce characteristics.'
      : 'Some workforce requirements (such as shift scheduling or family scope) may need adaptation.';

  return {
    dimensionScore: {
      id: 'workforce_applicability',
      label: 'Workforce Applicability',
      status: 'assessed',
      score: boundedScore,
      weight: DIMENSION_WEIGHTS.workforce_applicability,
      summary: label,
      evidence,
      explanation,
    },
    finding: {
      level,
      label,
      explanation,
      evidence,
    },
  };
}

export interface DurationEvaluationOutput {
  readonly dimensionScore: DimensionScore;
  readonly finding: CompatibilityFinding;
  readonly isIncompatible: boolean;
}

export function evaluateDurationCompatibility(
  resolved: ResolvedProgrammeTemplate,
  assessmentData: AssessmentData,
): DurationEvaluationOutput {
  const { template } = resolved;
  const requestedMonths = ASSESSMENT_DURATION_TO_MONTHS[assessmentData.programmeDuration];
  const supportedLabels = template.supportedDurations
    .map((m) => formatDurationLabel(m))
    .join(', ');

  if (requestedMonths === null) {
    const explanation = `Assessment duration is flexible. This template defaults to ${formatDurationLabel(template.defaultDurationMonths)} and supports ${supportedLabels}.`;
    return {
      dimensionScore: {
        id: 'duration_compatibility',
        label: 'Duration Compatibility',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.duration_compatibility,
        summary: `Flexible horizon — template supports ${supportedLabels}.`,
        evidence: [
          'Programme duration in assessment is set to Flexible / Not decided.',
          `Template supported durations: ${supportedLabels}.`,
        ],
        explanation,
      },
      finding: {
        level: 'not_assessed',
        label: `Flexible (supports ${supportedLabels})`,
        explanation,
        evidence: [
          `Default rollout: ${formatDurationLabel(template.defaultDurationMonths)}.`,
        ],
      },
      isIncompatible: false,
    };
  }

  if (template.defaultDurationMonths === requestedMonths) {
    const explanation = `Matches your confirmed ${formatDurationLabel(requestedMonths)} duration directly as the template’s default cycle.`;
    return {
      dimensionScore: {
        id: 'duration_compatibility',
        label: 'Duration Compatibility',
        status: 'assessed',
        score: 100,
        weight: DIMENSION_WEIGHTS.duration_compatibility,
        summary: `Exact match (${formatDurationLabel(requestedMonths)} default).`,
        evidence: [
          `Confirmed duration: ${formatDurationLabel(requestedMonths)}.`,
          `Template default duration: ${formatDurationLabel(template.defaultDurationMonths)}.`,
        ],
        explanation,
      },
      finding: {
        level: 'compatible',
        label: `Matches ${formatDurationLabel(requestedMonths)} default`,
        explanation,
        evidence: [`Supported durations: ${supportedLabels}.`],
      },
      isIncompatible: false,
    };
  }

  if (template.supportedDurations.includes(requestedMonths)) {
    const explanation = `Supports your confirmed ${formatDurationLabel(requestedMonths)} duration (default template rollout is ${formatDurationLabel(template.defaultDurationMonths)}).`;
    return {
      dimensionScore: {
        id: 'duration_compatibility',
        label: 'Duration Compatibility',
        status: 'assessed',
        score: 85,
        weight: DIMENSION_WEIGHTS.duration_compatibility,
        summary: `Supported (${formatDurationLabel(requestedMonths)} within ${supportedLabels}).`,
        evidence: [
          `Confirmed duration: ${formatDurationLabel(requestedMonths)}.`,
          `Template supports: ${supportedLabels}.`,
        ],
        explanation,
      },
      finding: {
        level: 'compatible',
        label: `Supports ${formatDurationLabel(requestedMonths)}`,
        explanation,
        evidence: [
          `Default rollout is ${formatDurationLabel(template.defaultDurationMonths)}.`,
        ],
      },
      isIncompatible: false,
    };
  }

  const explanation = `Confirmed duration (${formatDurationLabel(requestedMonths)}) is outside this template’s supported durations (${supportedLabels}). Adjust duration or tailor cadence if selected.`;
  return {
    dimensionScore: {
      id: 'duration_compatibility',
      label: 'Duration Compatibility',
      status: 'assessed',
      score: 30,
      weight: DIMENSION_WEIGHTS.duration_compatibility,
      summary: `Mismatch — requires ${supportedLabels}, confirmed ${formatDurationLabel(requestedMonths)}.`,
      evidence: [
        `Confirmed duration: ${formatDurationLabel(requestedMonths)}.`,
        `Template only supports: ${supportedLabels}.`,
      ],
      explanation,
    },
    finding: {
      level: 'incompatible',
      label: `Duration mismatch (supports ${supportedLabels})`,
      explanation,
      evidence: [
        `Confirmed assessment duration: ${formatDurationLabel(requestedMonths)}.`,
      ],
    },
    isIncompatible: true,
  };
}

export interface DeliveryEvaluationOutput {
  readonly dimensionScore: DimensionScore;
  readonly finding: CompatibilityFinding;
}

export function evaluateDeliveryCompatibility(
  resolved: ResolvedProgrammeTemplate,
  assessmentData: AssessmentData,
): DeliveryEvaluationOutput {
  const { template } = resolved;
  const distribution = sanitizeText(assessmentData.workforceDistribution);
  const hasLocationInfo = assessmentData.locationScope !== 'unset';
  const hasDistributionInfo = distribution.length > 0;
  const modeLabels = template.deliveryModes
    .map((m) => getDeliveryModeLabel(m))
    .join(', ');

  if (!hasLocationInfo && !hasDistributionInfo) {
    const explanation = `Location footprint and remote/hybrid distribution were not specified. Template supports ${modeLabels}.`;
    return {
      dimensionScore: {
        id: 'delivery_compatibility',
        label: 'Delivery Compatibility',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.delivery_compatibility,
        summary: `Delivery feasibility not assessed (location/distribution unspecified).`,
        evidence: [`Template delivery modes: ${modeLabels}.`],
        explanation,
      },
      finding: {
        level: 'not_assessed',
        label: 'Location & distribution not specified',
        explanation,
        evidence: [`Available modes: ${modeLabels}.`],
      },
    };
  }

  const evidence: string[] = [`Template delivery modes: ${modeLabels}.`];
  const isRemoteOrHybrid = /\b(remote|hybrid|distributed|pan[\s-]?india|wfh)\b/i.test(
    distribution,
  );
  const isMultiSite = assessmentData.locationScope === 'multi';
  const hasDigital =
    template.deliveryModes.includes('digital') ||
    template.deliveryModes.includes('hybrid');
  const hasHomeCollection = template.deliveryModes.includes('home_collection');

  let score = 80;
  if (isMultiSite || isRemoteOrHybrid) {
    if (template.locationApplicability === 'pan_india_digital') {
      score = 95;
      evidence.push(
        'Pan-India digital access provides equitable participation across distributed or multi-location teams.',
      );
    } else if (hasDigital && hasHomeCollection) {
      score = 85;
      evidence.push(
        'Digital access combined with home collection supports multi-city teams, subject to pin-code verification.',
      );
    } else if (hasDigital) {
      score = 75;
      evidence.push(
        'Digital core supports distributed participation; physical network components depend on city coverage.',
      );
    } else {
      score = 45;
      evidence.push(
        'Physical/site-bound delivery may limit participation for remote or smaller regional offices.',
      );
    }
  } else {
    // Single-site office
    score = 90;
    evidence.push(
      'Single-location footprint aligns cleanly with both digital and physical/on-site components.',
    );
  }

  if (hasDistributionInfo) {
    evidence.push(`Captured workforce distribution: "${distribution}".`);
  }

  const level =
    score >= 75 ? 'compatible' : score >= 55 ? 'partial' : 'requires_clarification';
  const label =
    level === 'compatible'
      ? 'Compatible delivery model'
      : level === 'partial'
        ? 'Partially compatible delivery model'
        : 'Delivery reach requires verification';
  const explanation =
    level === 'compatible'
      ? 'Template delivery channels match the confirmed location and distribution footprint.'
      : 'Confirm city-tier network density or home-collection serviceability for all employee locations.';

  return {
    dimensionScore: {
      id: 'delivery_compatibility',
      label: 'Delivery Compatibility',
      status: 'assessed',
      score,
      weight: DIMENSION_WEIGHTS.delivery_compatibility,
      summary: label,
      evidence,
      explanation,
    },
    finding: {
      level,
      label,
      explanation,
      evidence,
    },
  };
}

export interface ExistingComplementarityOutput {
  readonly dimensionScore: DimensionScore;
  readonly overlaps: readonly OverlapFinding[];
}

export function evaluateExistingProgrammeComplementarity(
  alignments: readonly ObjectiveAlignmentItem[],
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
): ExistingComplementarityOutput {
  const existing = assessmentData.existingProgrammes;

  if (existing.length === 0 || existing.includes('not_sure')) {
    return {
      dimensionScore: {
        id: 'existing_complementarity',
        label: 'Existing Programme Complementarity',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.existing_complementarity,
        summary: 'Existing programme details are unknown or not reported.',
        evidence: [profile.existingProgrammeContext.claritySummary],
        explanation:
          'Complementarity cannot be scored reliably because existing benefits were not reported or marked "Not sure". Absence of entries is never treated as proof that benefits do not exist.',
      },
      overlaps: [],
    };
  }

  if (existing.includes('none')) {
    return {
      dimensionScore: {
        id: 'existing_complementarity',
        label: 'Existing Programme Complementarity',
        status: 'assessed',
        score: 90,
        weight: DIMENSION_WEIGHTS.existing_complementarity,
        summary: 'Greenfield fit — HR reported no existing wellness programme.',
        evidence: [
          'HR reported no existing corporate wellness programme.',
          'Low risk of benefit duplication (confirm any standalone insurer riders).',
        ],
        explanation:
          'Because no existing wellness programme was reported, this template introduces structured coverage without known duplication.',
      },
      overlaps: [],
    };
  }

  const coverageMap = new Map(
    profile.coverageAnalysis.map((item) => [item.objectiveId, item]),
  );

  const overlaps: OverlapFinding[] = [];
  let matchedCount = 0;
  let overlapCount = 0;
  let clarificationCount = 0;
  let complementaryCount = 0;

  for (const alignment of alignments) {
    if (alignment.matchStrength === 'unaddressed') {
      continue;
    }
    matchedCount += 1;
    const cov = coverageMap.get(alignment.objectiveId);
    if (!cov) {
      continue;
    }

    if (cov.status === 'existing_coverage_indicated') {
      overlapCount += 1;
      overlaps.push({
        objectiveLabel: alignment.objectiveLabel,
        existingProgrammes: cov.matchedExistingProgrammes,
        overlappingServices: alignment.contributingServiceNames,
        status: 'potential_overlap',
        explanation: `Template services (${alignment.contributingServiceNames.join(', ')}) overlap with indicated existing coverage (${cov.matchedExistingProgrammes.join(', ')}). Review current utilisation before replacing or duplicating.`,
      });
    } else if (cov.status === 'requires_clarification') {
      clarificationCount += 1;
      overlaps.push({
        objectiveLabel: alignment.objectiveLabel,
        existingProgrammes: cov.matchedExistingProgrammes,
        overlappingServices: alignment.contributingServiceNames,
        status: 'requires_clarification',
        explanation: `Existing broad benefit (${cov.matchedExistingProgrammes.join(', ')}) may partially cover ${alignment.objectiveLabel.toLowerCase()}. Clarify policy depth to confirm complementarity.`,
      });
    } else {
      complementaryCount += 1;
    }
  }

  if (matchedCount === 0) {
    return {
      dimensionScore: {
        id: 'existing_complementarity',
        label: 'Existing Programme Complementarity',
        status: 'not_assessed',
        score: null,
        weight: DIMENSION_WEIGHTS.existing_complementarity,
        summary: 'No matched objectives to compare against existing programmes.',
        evidence: [profile.existingProgrammeContext.claritySummary],
        explanation:
          'Complementarity is marked Not Assessed because this template did not match selected objectives with reported existing coverage.',
      },
      overlaps: [],
    };
  }

  const score = Math.round(
    ((complementaryCount * 1 + clarificationCount * 0.65 + overlapCount * 0.35) /
      matchedCount) *
      100,
  );

  const evidence: string[] = [];
  if (complementaryCount > 0) {
    evidence.push(
      `${String(complementaryCount)} matched objective(s) complement unreported/open areas.`,
    );
  }
  if (clarificationCount > 0) {
    evidence.push(
      `${String(clarificationCount)} matched objective(s) require policy clarification against existing broad benefits.`,
    );
  }
  if (overlapCount > 0) {
    evidence.push(
      `${String(overlapCount)} matched objective(s) show potential overlap with indicated existing programmes.`,
    );
  }

  return {
    dimensionScore: {
      id: 'existing_complementarity',
      label: 'Existing Programme Complementarity',
      status: 'assessed',
      score,
      weight: DIMENSION_WEIGHTS.existing_complementarity,
      summary:
        overlapCount > 0
          ? `${String(overlapCount)} potential overlap(s), ${String(complementaryCount)} complementary area(s).`
          : `${String(complementaryCount)} complementary area(s) with no direct overlap indicated.`,
      evidence,
      explanation:
        overlapCount > 0
          ? 'Parts of this template overlap with reported existing benefits—review whether to retain, replace, or trim overlapping modules in later customisation.'
          : 'Matched components appear complementary to the existing benefits reported in your assessment.',
    },
    overlaps,
  };
}

export function evaluateBudgetContext(
  profile: WellnessNeedsProfile,
): BudgetAssessmentSummary {
  const budgetConstraint = profile.constraints.find((item) => item.id === 'budget');
  const capturedBudgetContext =
    budgetConstraint?.capturedValue ?? 'Not specified in assessment';

  return {
    status: 'not_assessed',
    capturedBudgetContext,
    explanation:
      'Budget compatibility is marked Not Assessed in Phase 8 because the illustrative catalogue and programme templates do not contain verified commercial pricing. Budget feasibility and package pricing will be evaluated in Phase 10+.',
  };
}

export function evaluateSpecialRequirements(
  resolved: ResolvedProgrammeTemplate,
  assessmentData: AssessmentData,
): readonly SpecialRequirementCheck[] {
  const rawSpecial = sanitizeText(assessmentData.specialRequirements);
  const rawAdditional = sanitizeText(assessmentData.additionalPriorities);
  const entries = [rawSpecial, rawAdditional].filter((text) => text.length > 0);
  if (entries.length === 0) {
    return [];
  }

  const { template } = resolved;
  const serviceIds = new Set(
    resolved.resolvedComponents
      .filter((item) => item.service !== null)
      .map((item) => item.component.catalogueServiceId),
  );
  const checks: SpecialRequirementCheck[] = [];

  for (const text of entries) {
    const lower = text.toLowerCase();
    const matchedSignals: string[] = [];

    if (
      /\b(family|dependent|dependents|spouse|parent|parents)\b/.test(lower) &&
      template.familyApplicability !== 'employee_only'
    ) {
      matchedSignals.push(
        `family coverage (${getFamilyApplicabilityLabel(template.familyApplicability)})`,
      );
    }
    if (
      /\b(home|doorstep|remote|virtual|digital)\b/.test(lower) &&
      (template.deliveryModes.includes('digital') ||
        template.deliveryModes.includes('home_collection'))
    ) {
      matchedSignals.push('digital / home-collection delivery');
    }
    if (
      /\b(onsite|on-site|camp|office)\b/.test(lower) &&
      template.deliveryModes.includes('onsite')
    ) {
      matchedSignals.push('on-site workplace delivery');
    }
    if (
      /\b(dental|vision|eye)\b/.test(lower) &&
      serviceIds.has('cat-opd-dental-vision')
    ) {
      matchedSignals.push('dental & vision OPD module');
    }
    if (
      /\b(mental|eap|counsell|stress)\b/.test(lower) &&
      serviceIds.has('cat-mw-eap-counselling')
    ) {
      matchedSignals.push('confidential EAP counselling');
    }

    if (matchedSignals.length > 0) {
      checks.push({
        requirementText: text,
        status: 'addressed',
        explanation: `Explicitly supported capability signal(s): ${matchedSignals.join(', ')}. Confirm exact operational details with HR before finalising.`,
      });
    } else {
      checks.push({
        requirementText: text,
        status: 'requires_clarification',
        explanation:
          'Cannot be automatically validated from current template metadata; confirm compatibility during customisation.',
      });
    }
  }

  return checks;
}

export function computeOverallSuitabilityScore(breakdown: readonly DimensionScore[]): {
  readonly overallScore: number | null;
  readonly assessedDimensionCount: number;
  readonly totalDimensionCount: number;
} {
  const assessed = breakdown.filter(
    (item) => item.status === 'assessed' && item.score !== null,
  );
  const totalWeight = assessed.reduce((sum, item) => sum + item.weight, 0);

  if (assessed.length < 2 || totalWeight === 0) {
    return {
      overallScore: null,
      assessedDimensionCount: assessed.length,
      totalDimensionCount: breakdown.length,
    };
  }

  const weightedSum = assessed.reduce(
    (sum, item) => sum + (item.score ?? 0) * item.weight,
    0,
  );

  return {
    overallScore: Math.round(weightedSum / totalWeight),
    assessedDimensionCount: assessed.length,
    totalDimensionCount: breakdown.length,
  };
}

export function classifyRecommendation(
  overallScore: number | null,
  assessedDimensionCount: number,
  matchedCoreObjectiveCount: number,
  hasObjectivesSelected: boolean,
  isDurationIncompatible: boolean,
): RecommendationClassification {
  if (overallScore === null || assessedDimensionCount < 2) {
    return 'requires_clarification';
  }
  if (
    overallScore >= 75 &&
    assessedDimensionCount >= 3 &&
    !isDurationIncompatible &&
    (!hasObjectivesSelected || matchedCoreObjectiveCount >= 1)
  ) {
    return 'strong_alignment';
  }
  if (overallScore >= 55 && !isDurationIncompatible) {
    return 'good_alignment';
  }
  if (overallScore >= 35) {
    return 'partial_alignment';
  }
  return 'requires_clarification';
}
