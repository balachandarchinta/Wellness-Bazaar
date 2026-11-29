import type {
  ComparisonCellValue,
  ComparisonDifferenceHighlight,
  ComparisonOverlapSummary,
  ComparisonProgrammeColumn,
  ComparisonRow,
  ComparisonServiceMatrixRow,
  PackageComparisonModel,
  ServiceInclusionState,
} from '../../types/comparison';
import type {
  ProgrammeRecommendation,
  RecommendationRunResult,
} from '../../types/recommendation';
import { getCategoryName, getDeliveryModeLabel } from '../catalogue/catalogueEngine';
import {
  formatDurationLabel,
  getTemplateCategoryName,
} from '../templates/templateEngine';
import {
  MIN_COMPARISON_PROGRAMMES,
  reconcileComparisonSelection,
} from './comparisonValidation';

export const COMPARISON_DISCLAIMER =
  'This comparison is built deterministically from Phase 6 illustrative catalogue services, Phase 7 programme templates, and Phase 8 explainable recommendations. It does not invent pricing, ROI, clinical outcomes, or confirmed vendor commitments. Budget feasibility and package customisation belong to Phase 10+.';

function hasDistinctValues(values: readonly string[]): boolean {
  return new Set(values.map((v) => v.trim().toLowerCase())).size > 1;
}

function getClassificationTone(
  classification: ProgrammeRecommendation['classification'],
): 'emerald' | 'amber' | 'slate' {
  if (classification === 'strong_alignment' || classification === 'good_alignment') {
    return 'emerald';
  }
  if (classification === 'partial_alignment') {
    return 'amber';
  }
  return 'slate';
}

function getCompatibilityTone(
  level: ProgrammeRecommendation['durationCompatibility']['level'],
): 'emerald' | 'amber' | 'slate' {
  if (level === 'compatible') {
    return 'emerald';
  }
  if (level === 'partial' || level === 'incompatible') {
    return 'amber';
  }
  return 'slate';
}

function buildColumns(
  selectedRecs: readonly ProgrammeRecommendation[],
): readonly ComparisonProgrammeColumn[] {
  return selectedRecs.map((rec) => ({
    templateId: rec.templateId,
    templateName: rec.templateName,
    categoryName: getTemplateCategoryName(rec.categoryId),
    rank: rec.rank,
    classification: rec.classification,
    classificationLabel: rec.classificationLabel,
    overallScore: rec.overallScore,
    assessedDimensionCount: rec.assessedDimensionCount,
    totalDimensionCount: rec.totalDimensionCount,
    coreServiceCount: rec.resolvedTemplate.coreComponents.length,
    optionalServiceCount: rec.resolvedTemplate.optionalComponents.length,
    recommendation: rec,
  }));
}

function buildServiceMatrix(
  selectedRecs: readonly ProgrammeRecommendation[],
): readonly ComparisonServiceMatrixRow[] {
  const serviceMap = new Map<
    string,
    {
      serviceName: string;
      categoryName: string;
      inclusionByTemplateId: Record<string, ServiceInclusionState>;
    }
  >();

  for (const rec of selectedRecs) {
    for (const comp of rec.resolvedTemplate.resolvedComponents) {
      if (!comp.service) {
        continue;
      }
      const existing = serviceMap.get(comp.service.id);
      if (existing) {
        existing.inclusionByTemplateId[rec.templateId] = comp.component.inclusionTier;
      } else {
        const inclusionByTemplateId: Record<string, ServiceInclusionState> = {};
        for (const other of selectedRecs) {
          inclusionByTemplateId[other.templateId] = 'not_included';
        }
        inclusionByTemplateId[rec.templateId] = comp.component.inclusionTier;
        serviceMap.set(comp.service.id, {
          serviceName: comp.service.name,
          categoryName: getCategoryName(comp.service.categoryId),
          inclusionByTemplateId,
        });
      }
    }
  }

  return Array.from(serviceMap.entries())
    .map(([serviceId, info]) => {
      const states = Object.values(info.inclusionByTemplateId);
      const sharedCount = states.filter((s) => s !== 'not_included').length;
      const differsAcrossSelection = new Set(states).size > 1;
      return {
        serviceId,
        serviceName: info.serviceName,
        categoryName: info.categoryName,
        inclusionByTemplateId: info.inclusionByTemplateId,
        sharedCount,
        differsAcrossSelection,
      };
    })
    .sort((a, b) => {
      if (b.sharedCount !== a.sharedCount) {
        return b.sharedCount - a.sharedCount;
      }
      return a.serviceName.localeCompare(b.serviceName);
    });
}

function intersectStrings(lists: readonly (readonly string[])[]): readonly string[] {
  if (lists.length === 0) {
    return [];
  }
  const [first, ...rest] = lists;
  if (!first) {
    return [];
  }
  const restSets = rest.map((list) => new Set(list));
  return Array.from(new Set(first))
    .filter((item) => restSets.every((set) => set.has(item)))
    .sort((a, b) => a.localeCompare(b));
}

function buildOverlaps(
  selectedRecs: readonly ProgrammeRecommendation[],
  serviceMatrix: readonly ComparisonServiceMatrixRow[],
): ComparisonOverlapSummary {
  const programmeCount = selectedRecs.length;

  const sharedServices = serviceMatrix
    .filter((row) => row.sharedCount === programmeCount)
    .map((row) => row.serviceName);

  const sharedObjectives = intersectStrings(
    selectedRecs.map((rec) => rec.matchedObjectiveLabels),
  );

  const sharedCategories = intersectStrings(
    selectedRecs.map((rec) =>
      rec.resolvedTemplate.resolvedComponents
        .filter((comp) => comp.service !== null)
        .map((comp) => (comp.service ? getCategoryName(comp.service.categoryId) : ''))
        .filter(Boolean),
    ),
  );

  const sharedDeliveryModes = intersectStrings(
    selectedRecs.map((rec) =>
      rec.resolvedTemplate.template.deliveryModes.map((m) => getDeliveryModeLabel(m)),
    ),
  );

  return {
    sharedServices,
    sharedObjectives,
    sharedCategories,
    sharedDeliveryModes,
  };
}

function buildComparisonRows(
  selectedRecs: readonly ProgrammeRecommendation[],
): readonly ComparisonRow[] {
  const mapCells = (
    builder: (rec: ProgrammeRecommendation) => Omit<ComparisonCellValue, 'templateId'>,
  ): {
    readonly valuesByTemplateId: Readonly<Record<string, ComparisonCellValue>>;
    readonly summaries: readonly string[];
  } => {
    const valuesByTemplateId: Record<string, ComparisonCellValue> = {};
    const summaries: string[] = [];
    for (const rec of selectedRecs) {
      const cell = builder(rec);
      valuesByTemplateId[rec.templateId] = {
        templateId: rec.templateId,
        ...cell,
      };
      summaries.push(cell.summary);
    }
    return { valuesByTemplateId, summaries };
  };

  // 1. Rank & Classification
  const rankRow = mapCells((rec) => ({
    summary: `Rank #${String(rec.rank)} · ${rec.classificationLabel}`,
    tone: getClassificationTone(rec.classification),
  }));

  // 2. Recommendation Score
  const scoreRow = mapCells((rec) => ({
    summary:
      rec.overallScore !== null
        ? `${String(rec.overallScore)} / 100 (${String(rec.assessedDimensionCount)} of ${String(rec.totalDimensionCount)} assessed)`
        : `Clarification needed (${String(rec.assessedDimensionCount)} of ${String(rec.totalDimensionCount)} assessed)`,
    tone:
      rec.overallScore === null
        ? 'slate'
        : rec.overallScore >= 75
          ? 'emerald'
          : rec.overallScore >= 55
            ? 'amber'
            : 'slate',
    isUnassessed: rec.overallScore === null,
  }));

  // 3. Corporate Objectives Addressed
  const objectivesRow = mapCells((rec) => ({
    summary:
      rec.matchedObjectiveLabels.length > 0
        ? `${String(rec.matchedObjectiveLabels.length)} objective(s) matched`
        : 'No direct objective match mapped',
    detailItems: rec.objectiveAlignments
      .filter((item) => item.matchStrength !== 'unaddressed')
      .map((item) => `${item.objectiveLabel} (${item.matchStrength})`),
    tone: rec.matchedObjectiveLabels.length > 0 ? 'emerald' : 'slate',
  }));

  // 4. Unaddressed Objectives / Requirements
  const unaddressedRow = mapCells((rec) => ({
    summary:
      rec.unaddressedRequirements.length > 0
        ? `${String(rec.unaddressedRequirements.length)} unaddressed requirement(s)`
        : 'All mapped objectives addressed',
    detailItems: rec.unaddressedRequirements,
    tone: rec.unaddressedRequirements.length === 0 ? 'emerald' : 'amber',
  }));

  // 5. Needs & Coverage Gaps Addressed
  const gapsRow = mapCells((rec) => {
    const gapDim = rec.scoringBreakdown.find((d) => d.id === 'gap_alignment');
    if (gapDim?.status === 'not_assessed') {
      return {
        summary: 'Not assessed (no open coverage gaps confirmed)',
        tone: 'slate',
        isUnassessed: true,
      };
    }
    return {
      summary:
        rec.addressedGaps.length > 0
          ? `${String(rec.addressedGaps.length)} open gap(s) addressed`
          : '0 open gaps addressed',
      detailItems: rec.addressedGaps,
      tone: rec.addressedGaps.length > 0 ? 'emerald' : 'amber',
    };
  });

  // 6. Core Services
  const coreRow = mapCells((rec) => {
    const items = rec.resolvedTemplate.coreComponents
      .filter((c) => c.service !== null)
      .map((c) => (c.service ? c.service.name : c.component.catalogueServiceId));
    return {
      summary: `${String(items.length)} core service(s)`,
      detailItems: items,
      tone: 'emerald',
    };
  });

  // 7. Optional Services
  const optionalRow = mapCells((rec) => {
    const items = rec.resolvedTemplate.optionalComponents
      .filter((c) => c.service !== null)
      .map((c) => (c.service ? c.service.name : c.component.catalogueServiceId));
    return {
      summary: items.length > 0 ? `${String(items.length)} optional add-on(s)` : 'None',
      detailItems: items,
      tone: 'slate',
    };
  });

  // 8. Service Categories & Coverage
  const categoriesRow = mapCells((rec) => {
    const uniqueCategories = Array.from(
      new Set(
        rec.resolvedTemplate.resolvedComponents
          .filter((c) => c.service !== null)
          .map((c) => (c.service ? getCategoryName(c.service.categoryId) : ''))
          .filter(Boolean),
      ),
    ).sort((a, b) => a.localeCompare(b));
    return {
      summary: `${String(uniqueCategories.length)} wellness categor${uniqueCategories.length === 1 ? 'y' : 'ies'}`,
      detailItems: uniqueCategories,
      tone: 'slate',
    };
  });

  // 9. Programme Duration & Compatibility
  const durationRow = mapCells((rec) => {
    const supported = rec.resolvedTemplate.template.supportedDurations
      .map((m) => formatDurationLabel(m))
      .join(', ');
    return {
      summary: `${rec.durationCompatibility.label} · Supports ${supported}`,
      detailItems: [rec.durationCompatibility.explanation],
      tone: getCompatibilityTone(rec.durationCompatibility.level),
      isUnassessed: rec.durationCompatibility.level === 'not_assessed',
    };
  });

  // 10. Delivery Compatibility
  const deliveryRow = mapCells((rec) => {
    const modes = rec.resolvedTemplate.template.deliveryModes
      .map((m) => getDeliveryModeLabel(m))
      .join(', ');
    return {
      summary: rec.deliveryCompatibility.label,
      detailItems: [`Delivery modes: ${modes}`, rec.deliveryCompatibility.explanation],
      tone: getCompatibilityTone(rec.deliveryCompatibility.level),
      isUnassessed: rec.deliveryCompatibility.level === 'not_assessed',
    };
  });

  // 11. Workforce Applicability
  const workforceRow = mapCells((rec) => ({
    summary: rec.workforceCompatibility.label,
    detailItems: [
      rec.workforceCompatibility.explanation,
      ...rec.workforceCompatibility.evidence,
    ],
    tone: getCompatibilityTone(rec.workforceCompatibility.level),
    isUnassessed: rec.workforceCompatibility.level === 'not_assessed',
  }));

  // 12. Existing Programme Complementarity
  const complementarityRow = mapCells((rec) => {
    const dim = rec.scoringBreakdown.find((d) => d.id === 'existing_complementarity');
    if (dim?.status === 'not_assessed') {
      return {
        summary: 'Not assessed (existing coverage unknown / not reported)',
        detailItems: [dim.explanation],
        tone: 'slate',
        isUnassessed: true,
      };
    }
    const overlapDetails = rec.existingProgrammeOverlaps.map(
      (o) => `${o.objectiveLabel}: ${o.explanation}`,
    );
    return {
      summary: dim?.summary ?? 'Assessed',
      detailItems:
        overlapDetails.length > 0 ? overlapDetails : dim ? [dim.explanation] : undefined,
      tone: rec.existingProgrammeOverlaps.length > 0 ? 'amber' : 'emerald',
    };
  });

  // 13. Budget Feasibility (explicitly Not Assessed)
  const budgetRow = mapCells((rec) => ({
    summary: `Not assessed (${rec.budgetAssessment.capturedBudgetContext})`,
    detailItems: [rec.budgetAssessment.explanation],
    tone: 'amber',
    isUnassessed: true,
  }));

  // 14. Assumptions
  const assumptionsRow = mapCells((rec) => ({
    summary: `${String(rec.assumptions.length)} documented assumption(s)`,
    detailItems: rec.assumptions,
    tone: 'slate',
  }));

  // 15. Constraints & Clarifications
  const clarificationsRow = mapCells((rec) => {
    const combined = [...rec.clarificationsRequired, ...rec.uncertainties];
    return {
      summary:
        combined.length > 0
          ? `${String(combined.length)} clarification / uncertainty item(s)`
          : 'No open clarifications flagged',
      detailItems: combined.length > 0 ? combined : rec.constraints,
      tone: combined.length > 0 ? 'amber' : 'emerald',
    };
  });

  const rows: ComparisonRow[] = [
    {
      id: 'rank_classification',
      label: 'Rank & Classification',
      section: 'overview',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) => r.classification),
      ),
      valuesByTemplateId: rankRow.valuesByTemplateId,
    },
    {
      id: 'suitability_score',
      label: 'Explainable Suitability Score',
      section: 'overview',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) =>
          r.overallScore !== null ? String(r.overallScore) : 'unscored',
        ),
      ),
      valuesByTemplateId: scoreRow.valuesByTemplateId,
    },
    {
      id: 'objectives_addressed',
      label: 'Corporate Objectives Addressed',
      section: 'alignment',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) => r.matchedObjectiveLabels.join('|')),
      ),
      valuesByTemplateId: objectivesRow.valuesByTemplateId,
    },
    {
      id: 'unaddressed_requirements',
      label: 'Unaddressed Requirements',
      section: 'alignment',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) => r.unaddressedRequirements.join('|')),
      ),
      expandable: true,
      valuesByTemplateId: unaddressedRow.valuesByTemplateId,
    },
    {
      id: 'gaps_addressed',
      label: 'Needs & Coverage Gaps Addressed',
      section: 'alignment',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) => r.addressedGaps.join('|')),
      ),
      valuesByTemplateId: gapsRow.valuesByTemplateId,
    },
    {
      id: 'core_services',
      label: 'Core Services',
      section: 'services',
      sourceKind: 'catalogue_template_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) =>
          r.resolvedTemplate.coreComponents
            .map((c) => c.component.catalogueServiceId)
            .sort()
            .join('|'),
        ),
      ),
      valuesByTemplateId: coreRow.valuesByTemplateId,
    },
    {
      id: 'optional_services',
      label: 'Optional Services',
      section: 'services',
      sourceKind: 'catalogue_template_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) =>
          r.resolvedTemplate.optionalComponents
            .map((c) => c.component.catalogueServiceId)
            .sort()
            .join('|'),
        ),
      ),
      expandable: true,
      valuesByTemplateId: optionalRow.valuesByTemplateId,
    },
    {
      id: 'service_categories',
      label: 'Service Categories & Coverage',
      section: 'services',
      sourceKind: 'catalogue_template_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map((r) =>
          (categoriesRow.valuesByTemplateId[r.templateId]?.detailItems ?? []).join('|'),
        ),
      ),
      valuesByTemplateId: categoriesRow.valuesByTemplateId,
    },
    {
      id: 'duration_compatibility',
      label: 'Programme Duration',
      section: 'compatibility',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(durationRow.summaries),
      valuesByTemplateId: durationRow.valuesByTemplateId,
    },
    {
      id: 'delivery_compatibility',
      label: 'Delivery Compatibility',
      section: 'compatibility',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(
        selectedRecs.map(
          (r) =>
            `${r.deliveryCompatibility.level}:${r.resolvedTemplate.template.deliveryModes.join(',')}`,
        ),
      ),
      expandable: true,
      valuesByTemplateId: deliveryRow.valuesByTemplateId,
    },
    {
      id: 'workforce_applicability',
      label: 'Workforce Applicability',
      section: 'compatibility',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(workforceRow.summaries),
      expandable: true,
      valuesByTemplateId: workforceRow.valuesByTemplateId,
    },
    {
      id: 'existing_complementarity',
      label: 'Existing Programme Complementarity',
      section: 'compatibility',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(complementarityRow.summaries),
      expandable: true,
      valuesByTemplateId: complementarityRow.valuesByTemplateId,
    },
    {
      id: 'budget_feasibility',
      label: 'Budget Feasibility',
      section: 'governance',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: false,
      expandable: true,
      valuesByTemplateId: budgetRow.valuesByTemplateId,
    },
    {
      id: 'assumptions',
      label: 'Assumptions',
      section: 'governance',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: false,
      expandable: true,
      valuesByTemplateId: assumptionsRow.valuesByTemplateId,
    },
    {
      id: 'constraints_clarifications',
      label: 'Constraints & Clarifications',
      section: 'governance',
      sourceKind: 'recommendation_fact',
      hasMeaningfulDifference: hasDistinctValues(clarificationsRow.summaries),
      expandable: true,
      valuesByTemplateId: clarificationsRow.valuesByTemplateId,
    },
  ];

  return rows;
}

function buildDifferenceHighlights(
  selectedRecs: readonly ProgrammeRecommendation[],
  serviceMatrix: readonly ComparisonServiceMatrixRow[],
): readonly ComparisonDifferenceHighlight[] {
  const highlights: ComparisonDifferenceHighlight[] = [];

  // 1. Score & alignment spread
  const scored = selectedRecs.filter((r) => r.overallScore !== null);
  if (scored.length >= 2) {
    const sortedByScore = [...scored].sort(
      (a, b) => (b.overallScore ?? -1) - (a.overallScore ?? -1),
    );
    const highest = sortedByScore[0];
    const lowest = sortedByScore[sortedByScore.length - 1];
    if (
      highest &&
      lowest &&
      highest.overallScore !== null &&
      lowest.overallScore !== null &&
      highest.overallScore !== lowest.overallScore
    ) {
      highlights.push({
        id: 'diff-score-spread',
        dimension: 'Alignment score spread',
        observation: `${highest.templateName} scores highest (${String(highest.overallScore)}/100, ${highest.classificationLabel}) compared with ${lowest.templateName} (${String(lowest.overallScore)}/100, ${lowest.classificationLabel}) across assessed dimensions.`,
        sourceKind: 'comparison_observation',
      });
    }
  }

  // 2. Objective coverage trade-offs
  const objectiveCounts = selectedRecs.map((r) => r.matchedObjectiveLabels.length);
  if (new Set(objectiveCounts).size > 1) {
    const mostMatched = [...selectedRecs].sort(
      (a, b) => b.matchedObjectiveLabels.length - a.matchedObjectiveLabels.length,
    )[0];
    if (mostMatched && mostMatched.matchedObjectiveLabels.length > 0) {
      highlights.push({
        id: 'diff-objectives',
        dimension: 'Corporate objective breadth',
        observation: `${mostMatched.templateName} directly addresses the most confirmed objectives (${String(mostMatched.matchedObjectiveLabels.length)}: ${mostMatched.matchedObjectiveLabels.join(', ')}).`,
        sourceKind: 'comparison_observation',
      });
    }
  }

  // 3. Unique services per programme
  for (const rec of selectedRecs) {
    const exclusiveCoreServices = serviceMatrix
      .filter(
        (row) =>
          row.sharedCount === 1 && row.inclusionByTemplateId[rec.templateId] === 'core',
      )
      .map((row) => row.serviceName);

    if (exclusiveCoreServices.length > 0) {
      highlights.push({
        id: `diff-unique-${rec.templateId}`,
        dimension: `Distinct core focus (${rec.templateName})`,
        observation: `Uniquely includes ${exclusiveCoreServices.slice(0, 3).join(', ')}${exclusiveCoreServices.length > 3 ? ` (+${String(exclusiveCoreServices.length - 3)} more)` : ''} as core service(s) within this comparison.`,
        sourceKind: 'comparison_observation',
      });
    }
  }

  // 4. Duration flexibility differences
  const durationSets = selectedRecs.map((r) =>
    r.resolvedTemplate.template.supportedDurations.join(','),
  );
  if (new Set(durationSets).size > 1) {
    const broadest = [...selectedRecs].sort(
      (a, b) =>
        b.resolvedTemplate.template.supportedDurations.length -
        a.resolvedTemplate.template.supportedDurations.length,
    )[0];
    if (broadest) {
      highlights.push({
        id: 'diff-duration',
        dimension: 'Duration flexibility',
        observation: `${broadest.templateName} offers the widest rollout horizon support (${broadest.resolvedTemplate.template.supportedDurations.map((m) => formatDurationLabel(m)).join(', ')}).`,
        sourceKind: 'comparison_observation',
      });
    }
  }

  // 5. Overlap vs complementarity differences
  const withOverlaps = selectedRecs.filter((r) => r.existingProgrammeOverlaps.length > 0);
  const withoutOverlaps = selectedRecs.filter(
    (r) => r.existingProgrammeOverlaps.length === 0,
  );
  if (withOverlaps.length > 0 && withoutOverlaps.length > 0) {
    highlights.push({
      id: 'diff-existing-overlap',
      dimension: 'Existing benefit overlap',
      observation: `${withOverlaps.map((r) => r.templateName).join(', ')} flag potential overlap with reported existing benefits, whereas ${withoutOverlaps.map((r) => r.templateName).join(', ')} show no direct reported overlap.`,
      sourceKind: 'comparison_observation',
    });
  }

  return highlights;
}

function buildUnassessedSummary(
  selectedRecs: readonly ProgrammeRecommendation[],
): readonly string[] {
  const items = new Set<string>([
    'Budget feasibility is marked Not Assessed across all compared programmes until commercial pricing is introduced in Phase 10+.',
  ]);

  for (const rec of selectedRecs) {
    for (const dim of rec.scoringBreakdown) {
      if (dim.status === 'not_assessed') {
        items.add(`${dim.label}: ${dim.summary}`);
      }
    }
  }

  return Array.from(items);
}

/**
 * Pure, deterministic comparison model builder.
 * Derives side-by-side comparison rows, core/optional service matrix, overlaps,
 * and comparison-derived difference highlights strictly from Phase 8 recommendations.
 */
export function buildPackageComparison(
  selectedTemplateIds: readonly string[],
  recommendationRun: RecommendationRunResult,
): PackageComparisonModel | null {
  const validation = reconcileComparisonSelection(
    selectedTemplateIds,
    recommendationRun.recommendations,
  );

  if (validation.validIds.length < MIN_COMPARISON_PROGRAMMES) {
    return null;
  }

  const recById = new Map(
    recommendationRun.recommendations.map((rec) => [rec.templateId, rec]),
  );

  // Order deterministically by Phase 8 rank so Rank #1 always leads left-to-right
  const selectedRecs = validation.validIds
    .map((id) => recById.get(id))
    .filter((rec): rec is ProgrammeRecommendation => rec !== undefined)
    .sort((a, b) => a.rank - b.rank);

  if (selectedRecs.length < MIN_COMPARISON_PROGRAMMES) {
    return null;
  }

  const columns = buildColumns(selectedRecs);
  const rows = buildComparisonRows(selectedRecs);
  const serviceMatrix = buildServiceMatrix(selectedRecs);
  const overlaps = buildOverlaps(selectedRecs, serviceMatrix);
  const differences = buildDifferenceHighlights(selectedRecs, serviceMatrix);
  const unassessedSummary = buildUnassessedSummary(selectedRecs);

  return {
    contextFingerprint: recommendationRun.contextFingerprint,
    columns,
    rows,
    serviceMatrix,
    overlaps,
    differences,
    unassessedSummary,
    disclaimer: COMPARISON_DISCLAIMER,
  };
}
