import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { PROGRAMME_TEMPLATES, TEMPLATE_CATEGORIES } from '../../data/programmeTemplates';
import type { WellnessNeedsProfile } from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import type { CatalogueService } from '../../types/catalogue';
import type {
  ProgrammeTemplate,
  TemplateCategoryDefinition,
} from '../../types/programmeTemplate';
import type {
  ExcludedTemplateRecord,
  ProgrammeRecommendation,
  RecommendationClassification,
  RecommendationFilterState,
  RecommendationRunResult,
  RecommendationStatus,
} from '../../types/recommendation';
import {
  getTemplateCategoryName,
  resolveProgrammeTemplate,
} from '../templates/templateEngine';
import {
  CLASSIFICATION_LABELS,
  classifyRecommendation,
  computeOverallSuitabilityScore,
  evaluateBudgetContext,
  evaluateDeliveryCompatibility,
  evaluateDurationCompatibility,
  evaluateExistingProgrammeComplementarity,
  evaluateGapAlignment,
  evaluateObjectiveAlignment,
  evaluateSpecialRequirements,
  evaluateWorkforceApplicability,
  RECOMMENDATION_DISCLAIMER,
  RECOMMENDATION_SCORING_NOTE,
} from './recommendationScoring';
import {
  computeRecommendationContextFingerprint,
  sanitizeRecommendationSearchQuery,
  validateRecommendationInputs,
} from './recommendationValidation';

export const INITIAL_RECOMMENDATION_FILTERS: RecommendationFilterState = {
  searchQuery: '',
  categoryId: 'all',
  durationMonths: 'all',
  classification: 'all',
  deliveryMode: 'all',
};

const CLASSIFICATION_SORT_RANK: Readonly<Record<RecommendationClassification, number>> = {
  strong_alignment: 4,
  good_alignment: 3,
  partial_alignment: 2,
  requires_clarification: 1,
};

function mapClassificationToStatus(
  classification: RecommendationClassification,
): RecommendationStatus {
  if (classification === 'strong_alignment' || classification === 'good_alignment') {
    return 'recommended';
  }
  if (classification === 'partial_alignment') {
    return 'conditional';
  }
  return 'exploratory';
}

interface UnrankedRecommendation {
  readonly recommendation: Omit<ProgrammeRecommendation, 'rank' | 'rankingExplanation'>;
  readonly matchedCoreObjectiveCount: number;
  readonly addressedGapCount: number;
}

/**
 * Deterministic, explainable corporate wellness programme recommendation engine.
 * Evaluates all active, valid Phase 7 programme templates using Phase 6 catalogue
 * resolution against the confirmed Phase 3 Assessment and Phase 4 Wellness Needs Profile.
 */
export function generateRecommendations(
  assessmentData: AssessmentData,
  profile: WellnessNeedsProfile,
  templates: readonly ProgrammeTemplate[] = PROGRAMME_TEMPLATES,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): RecommendationRunResult {
  const inputValidation = validateRecommendationInputs(assessmentData, profile);
  const contextFingerprint = computeRecommendationContextFingerprint(
    assessmentData,
    profile,
  );

  if (!inputValidation.isValid) {
    return {
      contextFingerprint,
      evaluatedTemplateCount: 0,
      recommendedCount: 0,
      recommendations: [],
      excludedTemplates: [],
      keyFindings: inputValidation.errors,
      scoringMethodologyNote: RECOMMENDATION_SCORING_NOTE,
      disclaimer: RECOMMENDATION_DISCLAIMER,
    };
  }

  const excludedTemplates: ExcludedTemplateRecord[] = [];
  const unranked: UnrankedRecommendation[] = [];

  for (const template of templates) {
    if (template.status !== 'active') {
      excludedTemplates.push({
        templateId: template.id,
        templateName: template.name,
        reason: 'Template is marked inactive.',
      });
      continue;
    }

    const resolved = resolveProgrammeTemplate(template, catalogueServices, categories);
    if (resolved.missingReferenceIds.length > 0 || resolved.validationIssues.length > 0) {
      const reason =
        resolved.missingReferenceIds.length > 0
          ? `Excluded due to missing catalogue service reference(s): ${resolved.missingReferenceIds.join(', ')}.`
          : `Excluded due to template validation issue(s): ${resolved.validationIssues.map((i) => i.message).join(' ')}`;
      excludedTemplates.push({
        templateId: template.id,
        templateName: template.name,
        reason,
      });
      continue;
    }

    const objectiveEval = evaluateObjectiveAlignment(resolved, assessmentData, profile);
    const gapEval = evaluateGapAlignment(objectiveEval.alignments, profile);
    const workforceEval = evaluateWorkforceApplicability(
      resolved,
      assessmentData,
      profile,
    );
    const durationEval = evaluateDurationCompatibility(resolved, assessmentData);
    const deliveryEval = evaluateDeliveryCompatibility(resolved, assessmentData);
    const complementarityEval = evaluateExistingProgrammeComplementarity(
      objectiveEval.alignments,
      assessmentData,
      profile,
    );
    const budgetAssessment = evaluateBudgetContext(profile);
    const specialChecks = evaluateSpecialRequirements(resolved, assessmentData);

    const scoringBreakdown = [
      objectiveEval.dimensionScore,
      gapEval.dimensionScore,
      workforceEval.dimensionScore,
      deliveryEval.dimensionScore,
      durationEval.dimensionScore,
      complementarityEval.dimensionScore,
    ] as const;

    const { overallScore, assessedDimensionCount, totalDimensionCount } =
      computeOverallSuitabilityScore(scoringBreakdown);

    const hasObjectivesSelected = assessmentData.wellnessObjectives.some(
      (id) => id !== 'other',
    );
    const classification = classifyRecommendation(
      overallScore,
      assessedDimensionCount,
      objectiveEval.matchedCoreObjectiveCount,
      hasObjectivesSelected,
      durationEval.isIncompatible,
    );
    const classificationLabel = CLASSIFICATION_LABELS[classification];
    const status = mapClassificationToStatus(classification);

    const matchedObjectiveLabels = objectiveEval.alignments
      .filter((item) => item.matchStrength !== 'unaddressed')
      .map((item) => item.objectiveLabel);

    const unaddressedRequirements = objectiveEval.alignments
      .filter((item) => item.matchStrength === 'unaddressed')
      .map((item) => `${item.objectiveLabel}: ${item.note}`);

    const positiveReasons: string[] = [];
    if (matchedObjectiveLabels.length > 0) {
      positiveReasons.push(
        `Addresses ${String(matchedObjectiveLabels.length)} confirmed corporate objective(s): ${matchedObjectiveLabels.join(', ')}.`,
      );
    }
    if (gapEval.addressedGaps.length > 0) {
      positiveReasons.push(
        `Helps close ${String(gapEval.addressedGaps.length)} open or unreported wellness gap(s).`,
      );
    }
    if (durationEval.finding.level === 'compatible') {
      positiveReasons.push(durationEval.finding.explanation);
    }
    if (deliveryEval.finding.level === 'compatible') {
      positiveReasons.push(deliveryEval.finding.explanation);
    }
    if (
      complementarityEval.dimensionScore.status === 'assessed' &&
      (complementarityEval.dimensionScore.score ?? 0) >= 75
    ) {
      positiveReasons.push(complementarityEval.dimensionScore.explanation);
    }

    const constraints: string[] = [];
    if (durationEval.isIncompatible) {
      constraints.push(durationEval.finding.explanation);
    }
    if (
      deliveryEval.finding.level !== 'compatible' &&
      deliveryEval.finding.level !== 'not_assessed'
    ) {
      constraints.push(deliveryEval.finding.explanation);
    }
    constraints.push(budgetAssessment.explanation);

    const uncertainties: string[] = [];
    const clarificationsRequired: string[] = [];

    for (const dim of scoringBreakdown) {
      if (dim.status === 'not_assessed') {
        uncertainties.push(`${dim.label}: ${dim.summary}`);
      }
    }
    for (const overlap of complementarityEval.overlaps) {
      clarificationsRequired.push(overlap.explanation);
    }
    for (const check of specialChecks) {
      if (check.status === 'requires_clarification') {
        clarificationsRequired.push(
          `Special requirement ("${check.requirementText}"): ${check.explanation}`,
        );
      }
    }
    if (assessmentData.wellnessObjectives.includes('other')) {
      clarificationsRequired.push(
        'Clarify your custom ("Other") wellness objective to confirm exact service fit.',
      );
    }
    if (assessmentData.programmeDuration === 'flexible') {
      clarificationsRequired.push(
        'Confirm preferred rollout horizon to lock programme cadence and milestones.',
      );
    }

    const assumptions = [
      'Recommendations evaluate illustrative Phase 7 template structures and Phase 6 sample catalogue capabilities only.',
      'Unreported existing benefits are never assumed to be absent; confirm internal HR and insurer riders before rollout.',
      'Budget feasibility is excluded from scoring until verified pricing is modelled in later phases.',
    ];

    const shortExplanation =
      classification === 'strong_alignment'
        ? `Strongly aligned with your confirmed priorities (${matchedObjectiveLabels.slice(0, 2).join(', ') || template.name}) and workforce context.`
        : classification === 'good_alignment'
          ? `Good structural fit addressing ${matchedObjectiveLabels.length > 0 ? matchedObjectiveLabels.slice(0, 2).join(', ') : 'general corporate wellness needs'}, with minor gaps or refinements to review.`
          : classification === 'partial_alignment'
            ? `Partially aligned—covers select elements of your confirmed context, with unaddressed objectives or duration trade-offs noted.`
            : `Requires additional assessment detail or clarification before confirming suitability.`;

    unranked.push({
      recommendation: {
        templateId: template.id,
        templateName: template.name,
        categoryId: template.categoryId,
        overallScore,
        assessedDimensionCount,
        totalDimensionCount,
        classification,
        classificationLabel,
        status,
        scoringBreakdown,
        shortExplanation,
        positiveReasons,
        objectiveAlignments: objectiveEval.alignments,
        matchedObjectiveLabels,
        unaddressedRequirements,
        contributingServices: objectiveEval.contributingServices,
        workforceCompatibility: workforceEval.finding,
        durationCompatibility: durationEval.finding,
        deliveryCompatibility: deliveryEval.finding,
        existingProgrammeOverlaps: complementarityEval.overlaps,
        addressedGaps: gapEval.addressedGaps,
        constraints,
        uncertainties,
        clarificationsRequired,
        assumptions,
        budgetAssessment,
        specialRequirementChecks: specialChecks,
        limitations: [...template.limitations],
        resolvedTemplate: resolved,
      },
      matchedCoreObjectiveCount: objectiveEval.matchedCoreObjectiveCount,
      addressedGapCount: gapEval.addressedGaps.length,
    });
  }

  // Deterministic ranking: Classification tier -> Overall score -> Core objective matches -> Addressed gaps -> Template ID
  unranked.sort((a, b) => {
    const tierDiff =
      CLASSIFICATION_SORT_RANK[b.recommendation.classification] -
      CLASSIFICATION_SORT_RANK[a.recommendation.classification];
    if (tierDiff !== 0) {
      return tierDiff;
    }

    const scoreDiff =
      (b.recommendation.overallScore ?? -1) - (a.recommendation.overallScore ?? -1);
    if (scoreDiff !== 0) {
      return scoreDiff;
    }

    const coreDiff = b.matchedCoreObjectiveCount - a.matchedCoreObjectiveCount;
    if (coreDiff !== 0) {
      return coreDiff;
    }

    const gapDiff = b.addressedGapCount - a.addressedGapCount;
    if (gapDiff !== 0) {
      return gapDiff;
    }

    return a.recommendation.templateId.localeCompare(b.recommendation.templateId);
  });

  const recommendations: ProgrammeRecommendation[] = unranked.map((entry, index) => {
    const rank = index + 1;
    const prev = index > 0 ? unranked[index - 1] : undefined;
    const tiedWithPrevious =
      prev?.recommendation.classification === entry.recommendation.classification &&
      prev.recommendation.overallScore === entry.recommendation.overallScore;

    const scoreText =
      entry.recommendation.overallScore !== null
        ? `${String(entry.recommendation.overallScore)}/100 across ${String(entry.recommendation.assessedDimensionCount)} of ${String(entry.recommendation.totalDimensionCount)} assessed dimensions`
        : `not scored (${String(entry.recommendation.assessedDimensionCount)} of ${String(entry.recommendation.totalDimensionCount)} dimensions assessed)`;

    const rankingExplanation =
      rank === 1
        ? `Ranked #1 (${entry.recommendation.classificationLabel}; ${scoreText}) based on highest combined objective, gap, and compatibility alignment.`
        : tiedWithPrevious
          ? `Ranked #${String(rank)} (${entry.recommendation.classificationLabel}; ${scoreText}), ordered deterministically after #${String(rank - 1)} via core objective coverage, gap coverage, and template ID tie-breaking.`
          : `Ranked #${String(rank)} (${entry.recommendation.classificationLabel}; ${scoreText}) relative to higher-ranked templates with stronger objective or compatibility fit.`;

    return {
      ...entry.recommendation,
      rank,
      rankingExplanation,
    };
  });

  const recommendedCount = recommendations.filter(
    (item) => item.status === 'recommended',
  ).length;

  const keyFindings: string[] = [];
  const topRecommendation = recommendations[0];
  if (topRecommendation) {
    keyFindings.push(
      `Top-ranked template: ${topRecommendation.templateName} (${topRecommendation.classificationLabel}${topRecommendation.overallScore !== null ? `, ${String(topRecommendation.overallScore)}/100` : ''}).`,
    );
  }
  keyFindings.push(
    `${String(recommendedCount)} of ${String(recommendations.length)} active template(s) achieved Strong or Good alignment with your confirmed context.`,
  );
  keyFindings.push(
    'Budget compatibility is marked Not Assessed across all templates until commercial pricing is introduced in Phase 10+.',
  );
  if (excludedTemplates.length > 0) {
    keyFindings.push(
      `${String(excludedTemplates.length)} inactive or invalid template(s) were excluded automatically.`,
    );
  }

  return {
    contextFingerprint,
    evaluatedTemplateCount: recommendations.length,
    recommendedCount,
    recommendations,
    excludedTemplates,
    keyFindings,
    scoringMethodologyNote: RECOMMENDATION_SCORING_NOTE,
    disclaimer: RECOMMENDATION_DISCLAIMER,
  };
}

export function filterRecommendations(
  recommendations: readonly ProgrammeRecommendation[],
  filters: RecommendationFilterState,
  categories: readonly TemplateCategoryDefinition[] = TEMPLATE_CATEGORIES,
): readonly ProgrammeRecommendation[] {
  const cleanedQuery = sanitizeRecommendationSearchQuery(
    filters.searchQuery,
  ).toLowerCase();
  const tokens = cleanedQuery.length > 0 ? cleanedQuery.split(' ').filter(Boolean) : [];

  return recommendations.filter((item) => {
    const { template } = item.resolvedTemplate;

    if (filters.categoryId !== 'all' && item.categoryId !== filters.categoryId) {
      return false;
    }

    if (
      filters.durationMonths !== 'all' &&
      !template.supportedDurations.includes(filters.durationMonths)
    ) {
      return false;
    }

    if (
      filters.classification !== 'all' &&
      item.classification !== filters.classification
    ) {
      return false;
    }

    if (
      filters.deliveryMode !== 'all' &&
      !template.deliveryModes.includes(filters.deliveryMode)
    ) {
      return false;
    }

    if (tokens.length > 0) {
      const haystack = [
        item.templateName,
        getTemplateCategoryName(item.categoryId, categories),
        item.classificationLabel,
        item.shortExplanation,
        ...item.matchedObjectiveLabels,
        ...item.contributingServices.map((svc) => svc.serviceName),
        ...template.tags,
      ]
        .join(' ')
        .toLowerCase();

      return tokens.every((token) => haystack.includes(token));
    }

    return true;
  });
}

export function countActiveRecommendationFilters(
  filters: RecommendationFilterState,
): number {
  let count = 0;
  if (sanitizeRecommendationSearchQuery(filters.searchQuery).length > 0) {
    count += 1;
  }
  if (filters.categoryId !== 'all') {
    count += 1;
  }
  if (filters.durationMonths !== 'all') {
    count += 1;
  }
  if (filters.classification !== 'all') {
    count += 1;
  }
  if (filters.deliveryMode !== 'all') {
    count += 1;
  }
  return count;
}
