import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import { buildPackageComparison } from '../domain/comparison/comparisonEngine';
import {
  canAddToComparison,
  MAX_COMPARISON_PROGRAMMES,
  reconcileComparisonSelection,
} from '../domain/comparison/comparisonValidation';
import { generateRecommendations } from '../domain/recommendations/recommendationEngine';
import type { AssessmentData } from '../types/assessment';

function buildRun(overrides: Partial<AssessmentData> = {}) {
  const assessment: AssessmentData = {
    ...INITIAL_ASSESSMENT_DATA,
    organisationName: 'Helios Systems',
    employeeCount: '600',
    wellnessObjectives: ['mental_wellbeing', 'preventive_screening'],
    existingProgrammes: ['none'],
    programmeDuration: '12_months',
    locationScope: 'multi',
    workforceType: 'desk_based',
    workforceDistribution: 'Hybrid across 3 cities',
    ...overrides,
  };
  return generateRecommendations(assessment, analyseWellnessNeeds(assessment));
}

describe('Phase 9 Package Comparison domain, validation, and overlap/difference analysis', () => {
  it('validates selections, deduplicates, removes invalid IDs, and enforces the 3-programme limit', () => {
    const run = buildRun();
    const ids = run.recommendations.map((r) => r.templateId);
    const [id0, id1, id2, id3] = ids;
    if (!id0 || !id1 || !id2 || !id3) {
      throw new Error('Expected at least 4 recommendations.');
    }

    expect(reconcileComparisonSelection([], run.recommendations).status).toBe('empty');
    expect(reconcileComparisonSelection([id0], run.recommendations).status).toBe(
      'insufficient',
    );

    const reconciled = reconcileComparisonSelection(
      [id0, 'tpl-invalid-stale', id0, id1, id2, id3],
      run.recommendations,
    );
    expect(reconciled.status).toBe('ready');
    expect(reconciled.validIds).toEqual([id0, id1, id2]);
    expect(reconciled.removedIds).toEqual(['tpl-invalid-stale']);
    expect(reconciled.duplicateIdsRemoved).toEqual([id0]);
    expect(reconciled.exceededLimit).toBe(true);
    expect(reconciled.notices.length).toBe(2);

    // canAddToComparison checks
    expect(canAddToComparison([id0, id1], id2, run.recommendations).allowed).toBe(true);
    expect(canAddToComparison([id0, id1], id0, run.recommendations).allowed).toBe(false);
    expect(
      canAddToComparison([id0, id1], 'tpl-unknown', run.recommendations).allowed,
    ).toBe(false);
    const limitCheck = canAddToComparison([id0, id1, id2], id3, run.recommendations);
    expect(limitCheck.allowed).toBe(false);
    expect(limitCheck.reason).toContain(String(MAX_COMPARISON_PROGRAMMES));
  });

  it('builds deterministic side-by-side comparison models with rank-ordered columns, service matrix, overlaps, and differences', () => {
    const run = buildRun();
    const selected = ['tpl-opd-access', 'tpl-mental-wellness', 'tpl-preventive-health'];

    const comp1 = buildPackageComparison(selected, run);
    const comp2 = buildPackageComparison(selected, run);
    expect(comp1).toEqual(comp2);
    expect(comp1).not.toBeNull();
    if (!comp1) {
      return;
    }

    // Columns are deterministically ordered by Phase 8 rank
    const ranks = comp1.columns.map((c) => c.rank);
    expect(ranks).toEqual([...ranks].sort((a, b) => a - b));

    // All 15 structured rows exist, and sourceKind distinguishes facts vs observations
    expect(comp1.rows).toHaveLength(15);
    const budgetRow = comp1.rows.find((r) => r.id === 'budget_feasibility');
    expect(budgetRow?.valuesByTemplateId['tpl-mental-wellness']?.isUnassessed).toBe(true);
    expect(budgetRow?.valuesByTemplateId['tpl-mental-wellness']?.summary).toMatch(
      /Not assessed/i,
    );

    // Core vs Optional Service Matrix resolves real Phase 6 services
    const gpRow = comp1.serviceMatrix.find(
      (r) => r.serviceId === 'cat-pc-gp-teleconsult',
    );
    expect(gpRow?.inclusionByTemplateId['tpl-preventive-health']).toBe('core');
    expect(gpRow?.inclusionByTemplateId['tpl-opd-access']).toBe('core');
    expect(gpRow?.inclusionByTemplateId['tpl-mental-wellness']).toBe('not_included');

    // Overlaps & Differences
    expect(comp1.overlaps.sharedDeliveryModes).toContain('Digital / Virtual');
    expect(comp1.differences.length).toBeGreaterThanOrEqual(2);
    expect(comp1.differences[0]?.sourceKind).toBe('comparison_observation');
  });

  it('returns null when fewer than 2 valid programmes are selected and surfaces unassessed dimensions honestly', () => {
    const minimalRun = buildRun({
      wellnessObjectives: [],
      existingProgrammes: [],
      programmeDuration: 'flexible',
      locationScope: 'unset',
      workforceType: 'unset',
      workforceDistribution: '',
    });

    expect(buildPackageComparison(['tpl-mental-wellness'], minimalRun)).toBeNull();

    const comp = buildPackageComparison(
      ['tpl-mental-wellness', 'tpl-preventive-health'],
      minimalRun,
    );
    expect(comp).not.toBeNull();
    if (!comp) {
      return;
    }

    expect(comp.unassessedSummary.some((item) => /Budget feasibility/i.test(item))).toBe(
      true,
    );
    expect(comp.unassessedSummary.some((item) => /Objective Alignment/i.test(item))).toBe(
      true,
    );
    const scoreRow = comp.rows.find((r) => r.id === 'suitability_score');
    expect(scoreRow?.valuesByTemplateId['tpl-mental-wellness']?.isUnassessed).toBe(true);
  });
});
