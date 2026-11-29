import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { PROGRAMME_TEMPLATES } from '../data/programmeTemplates';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import {
  countActiveRecommendationFilters,
  filterRecommendations,
  generateRecommendations,
  INITIAL_RECOMMENDATION_FILTERS,
} from '../domain/recommendations/recommendationEngine';
import { DIMENSION_WEIGHTS } from '../domain/recommendations/recommendationScoring';
import {
  computeRecommendationContextFingerprint,
  MAX_RECOMMENDATION_SEARCH_LENGTH,
  sanitizeRecommendationSearchQuery,
} from '../domain/recommendations/recommendationValidation';
import type { AssessmentData } from '../types/assessment';
import type { ProgrammeTemplate } from '../types/programmeTemplate';

function buildAssessment(overrides: Partial<AssessmentData>): AssessmentData {
  return {
    ...INITIAL_ASSESSMENT_DATA,
    organisationName: 'Veridian Corp',
    employeeCount: '600',
    ...overrides,
  };
}

describe('Phase 8 Explainable Recommendation Engine domain & scoring', () => {
  it('sums documented dimension weights to 100 and produces deterministic, reproducible rankings', () => {
    const totalWeight = Object.values(DIMENSION_WEIGHTS).reduce((a, b) => a + b, 0);
    expect(totalWeight).toBe(100);

    const assessment = buildAssessment({
      wellnessObjectives: ['mental_wellbeing'],
      existingProgrammes: ['none'],
      programmeDuration: '12_months',
      locationScope: 'multi',
      workforceType: 'desk_based',
      workforceDistribution: 'Hybrid across 4 cities',
    });
    const profile = analyseWellnessNeeds(assessment);

    const run1 = generateRecommendations(assessment, profile);
    const run2 = generateRecommendations(assessment, profile);

    expect(run1).toEqual(run2);
    expect(run1.evaluatedTemplateCount).toBe(6);
    expect(run1.excludedTemplates).toEqual([]);
    expect(run1.recommendations[0]?.templateId).toBe('tpl-mental-wellness');
    expect(run1.recommendations[0]?.classification).toBe('strong_alignment');
    expect(run1.recommendations[0]?.rank).toBe(1);

    // Budget must always be explicitly not_assessed across all recommendations
    for (const rec of run1.recommendations) {
      expect(rec.budgetAssessment.status).toBe('not_assessed');
    }
  });

  it('ranks OPD Access Programme #1 for OPD-focused 12-month needs and handles duration incompatibility honestly', () => {
    const opd12m = buildAssessment({
      wellnessObjectives: ['opd_support', 'general_healthcare'],
      existingProgrammes: ['none'],
      programmeDuration: '12_months',
      locationScope: 'single',
    });
    const opdRun = generateRecommendations(opd12m, analyseWellnessNeeds(opd12m));
    expect(opdRun.recommendations[0]?.templateId).toBe('tpl-opd-access');
    expect(opdRun.recommendations[0]?.classification).toBe('strong_alignment');

    // Now test 3-month duration: OPD Access supports only 12 months -> incompatible duration
    const opd3m = buildAssessment({
      wellnessObjectives: ['opd_support'],
      existingProgrammes: ['none'],
      programmeDuration: '3_months',
    });
    const run3m = generateRecommendations(opd3m, analyseWellnessNeeds(opd3m));
    const opdRec = run3m.recommendations.find((r) => r.templateId === 'tpl-opd-access');
    expect(opdRec?.durationCompatibility.level).toBe('incompatible');
    expect(opdRec?.classification).not.toBe('strong_alignment');
  });

  it('handles missing/unknown inputs transparently as not_assessed rather than scoring unknowns negatively', () => {
    const minimal = buildAssessment({
      wellnessObjectives: [],
      existingProgrammes: [],
      programmeDuration: 'flexible',
      locationScope: 'unset',
      workforceType: 'unset',
    });
    const profile = analyseWellnessNeeds(minimal);
    const run = generateRecommendations(minimal, profile);

    expect(run.evaluatedTemplateCount).toBe(6);
    const first = run.recommendations[0];
    expect(first).toBeDefined();

    const dimMap = new Map(first?.scoringBreakdown.map((d) => [d.id, d]));
    expect(dimMap.get('objective_alignment')?.status).toBe('not_assessed');
    expect(dimMap.get('gap_alignment')?.status).toBe('not_assessed');
    expect(dimMap.get('duration_compatibility')?.status).toBe('not_assessed');
    expect(dimMap.get('delivery_compatibility')?.status).toBe('not_assessed');
    expect(dimMap.get('existing_complementarity')?.status).toBe('not_assessed');

    // Only 1 dimension assessed (workforce headcount) -> requires_clarification, null score
    expect(first?.overallScore).toBeNull();
    expect(first?.classification).toBe('requires_clarification');
  });

  it('surfaces existing programme overlaps, shift/workforce cues, and unverified special requirements as clarifications', () => {
    const assessment = buildAssessment({
      wellnessObjectives: ['mental_wellbeing', 'preventive_screening'],
      existingProgrammes: ['mental_wellbeing_programme'],
      programmeDuration: '12_months',
      workforceType: 'field_based',
      shiftCharacteristics: '24x7 rotational shifts',
      specialRequirements: 'Must cover family dependents and ISO-27001 audit letter',
    });
    const profile = analyseWellnessNeeds(assessment);
    const run = generateRecommendations(assessment, profile);

    const mentalRec = run.recommendations.find(
      (r) => r.templateId === 'tpl-mental-wellness',
    );
    expect(mentalRec?.existingProgrammeOverlaps.length).toBeGreaterThanOrEqual(1);
    expect(mentalRec?.existingProgrammeOverlaps[0]?.status).toBe('potential_overlap');

    // Unverified special requirement should trigger clarification on templates lacking ISO metadata
    const customAssessment = buildAssessment({
      wellnessObjectives: ['preventive_screening'],
      specialRequirements: 'Custom biometric hardware integration required',
    });
    const customRun = generateRecommendations(
      customAssessment,
      analyseWellnessNeeds(customAssessment),
    );
    const preventiveRec = customRun.recommendations.find(
      (r) => r.templateId === 'tpl-preventive-health',
    );
    expect(
      preventiveRec?.specialRequirementChecks.some(
        (check) => check.status === 'requires_clarification',
      ),
    ).toBe(true);
    expect(
      preventiveRec?.clarificationsRequired.some((c) =>
        c.includes('biometric hardware integration'),
      ),
    ).toBe(true);
  });

  it('excludes inactive templates and templates with missing catalogue references, and breaks ties deterministically', () => {
    const baseTemplate = PROGRAMME_TEMPLATES[0];
    if (!baseTemplate) {
      throw new Error('Expected base template.');
    }
    const comp0 = baseTemplate.components[0];
    if (!comp0) {
      throw new Error('Expected base component.');
    }

    const customTemplates: readonly ProgrammeTemplate[] = [
      { ...baseTemplate, id: 'tpl-z-tie', name: 'Z Tie Template' },
      { ...baseTemplate, id: 'tpl-a-tie', name: 'A Tie Template' },
      {
        ...baseTemplate,
        id: 'tpl-inactive',
        name: 'Inactive Template',
        status: 'inactive',
      },
      {
        ...baseTemplate,
        id: 'tpl-broken-ref',
        name: 'Broken Ref Template',
        components: [{ ...comp0, catalogueServiceId: 'cat-nonexistent' }],
      },
    ];

    const assessment = buildAssessment({
      wellnessObjectives: ['preventive_screening'],
      existingProgrammes: ['none'],
      programmeDuration: '12_months',
    });
    const run = generateRecommendations(
      assessment,
      analyseWellnessNeeds(assessment),
      customTemplates,
      CATALOGUE_SERVICES,
    );

    expect(run.evaluatedTemplateCount).toBe(2);
    expect(run.excludedTemplates.map((e) => e.templateId).sort()).toEqual([
      'tpl-broken-ref',
      'tpl-inactive',
    ]);
    // Identical scores tie-break alphabetically by template ID
    expect(run.recommendations.map((r) => r.templateId)).toEqual([
      'tpl-a-tie',
      'tpl-z-tie',
    ]);
    expect(run.recommendations[1]?.rankingExplanation).toMatch(/tie-breaking/i);
  });

  it('sanitizes search queries, detects context fingerprint changes, and filters recommendations accurately', () => {
    expect(sanitizeRecommendationSearchQuery('  mental\u0000\n wellness  ')).toBe(
      'mental wellness',
    );
    expect(
      sanitizeRecommendationSearchQuery(
        'k'.repeat(MAX_RECOMMENDATION_SEARCH_LENGTH + 25),
      ),
    ).toHaveLength(MAX_RECOMMENDATION_SEARCH_LENGTH);

    const a1 = buildAssessment({ wellnessObjectives: ['mental_wellbeing'] });
    const a2 = buildAssessment({ wellnessObjectives: ['opd_support'] });
    expect(
      computeRecommendationContextFingerprint(a1, analyseWellnessNeeds(a1)),
    ).not.toBe(computeRecommendationContextFingerprint(a2, analyseWellnessNeeds(a2)));

    const run = generateRecommendations(a1, analyseWellnessNeeds(a1));
    const filtered = filterRecommendations(run.recommendations, {
      ...INITIAL_RECOMMENDATION_FILTERS,
      categoryId: 'mental_wellness',
      searchQuery: 'EAP',
    });
    expect(filtered.map((r) => r.templateId)).toEqual(['tpl-mental-wellness']);

    expect(
      countActiveRecommendationFilters({
        ...INITIAL_RECOMMENDATION_FILTERS,
        searchQuery: 'eap',
        categoryId: 'mental_wellness',
        durationMonths: 12,
      }),
    ).toBe(3);
  });
});
