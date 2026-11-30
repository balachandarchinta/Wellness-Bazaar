import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { PRICING_ESTIMATE_DISCLAIMER } from '../data/servicePricing';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import { buildBaselinePackageState } from '../domain/customisation/customisationEngine';
import { calculatePackagePricing } from '../domain/pricing/pricingEngine';
import {
  buildQuotationReferenceCode,
  buildQuotationSnapshot,
  buildQuotationSourceFingerprint,
} from '../domain/quotation/quotationBuilder';
import { generateRecommendations } from '../domain/recommendations/recommendationEngine';
import { calculateSegmentedProgrammeCost } from '../domain/segmentation/segmentationCostEngine';
import {
  buildInitialSegmentedState,
  buildPhase10SnapshotKey,
} from '../domain/segmentation/tierBuilder';
import type { AssessmentData } from '../types/assessment';

const SAMPLE_ASSESSMENT: AssessmentData = {
  ...INITIAL_ASSESSMENT_DATA,
  organisationName: 'Meridian BioTech',
  industry: 'Biotechnology',
  employeeCount: '200',
  workforceType: 'desk_based',
  locationScope: 'multi',
  workforceDistribution: 'Bengaluru & Hyderabad',
  wellnessObjectives: ['mental_wellbeing', 'preventive_screening'],
  existingProgrammes: ['none'],
  programmeDuration: '12_months',
};

function buildFixtures(assessment: AssessmentData = SAMPLE_ASSESSMENT) {
  const profile = analyseWellnessNeeds(assessment);
  const run = generateRecommendations(assessment, profile);
  const rec = run.recommendations[0];
  if (!rec) {
    throw new Error('Expected at least one recommendation.');
  }
  const phase10State = buildBaselinePackageState(rec, assessment, run.contextFingerprint);
  const phase10Pricing = calculatePackagePricing(phase10State);
  const phase11State = buildInitialSegmentedState(phase10State);
  const phase11Consolidated = calculateSegmentedProgrammeCost(
    phase11State,
    phase10Pricing.estimatedTotalProgrammeCostInr,
    phase10Pricing.estimatedTotalProgrammeCostInr,
  );
  return { rec, phase10State, phase10Pricing, phase11State, phase11Consolidated };
}

describe('Phase 12 Indicative Quotation domain builder, pricing reconciliation & staleness', () => {
  it('generates deterministic Phase 10 quotation matching Phase 10 pricing, unpriced disclosures, and value-added separation without mutating source', () => {
    const { rec, phase10State, phase10Pricing, phase11State, phase11Consolidated } =
      buildFixtures();
    const keyBefore = buildPhase10SnapshotKey(phase10State);

    const run1 = buildQuotationSnapshot({
      sourceMode: 'phase10_customised',
      assessmentData: SAMPLE_ASSESSMENT,
      preferredRecommendation: rec,
      phase10State,
      phase10Pricing,
      phase11State,
      phase11Consolidated,
      version: 1,
      generatedDateIso: '2026-11-30',
    });
    const run2 = buildQuotationSnapshot({
      sourceMode: 'phase10_customised',
      assessmentData: SAMPLE_ASSESSMENT,
      preferredRecommendation: rec,
      phase10State,
      phase10Pricing,
      phase11State,
      phase11Consolidated,
      version: 1,
      generatedDateIso: '2026-11-30',
    });

    expect(run1).toEqual(run2);
    expect(buildPhase10SnapshotKey(phase10State)).toBe(keyBefore);
    expect(run1.snapshot.referenceCode).toBe('WB-Q-20261130-MERI-V1');
    expect(run1.snapshot.sourceMode).toBe('phase10_customised');
    expect(run1.snapshot.segmentBreakdown).toHaveLength(0);

    // Exact pricing reconciliation with Phase 10
    expect(run1.snapshot.investment.totalIndicativeCostInr).toBe(
      phase10Pricing.estimatedTotalProgrammeCostInr,
    );
    expect(run1.snapshot.investment.costPerCoveredEmployeeInr).toBe(
      phase10Pricing.costPerEligibleEmployeeInr,
    );
    expect(run1.snapshot.investment.disclaimer).toBe(PRICING_ESTIMATE_DISCLAIMER);

    // Unpriced service disclosed cleanly (Mental Wellness includes unpriced Resilience Sessions)
    expect(run1.snapshot.investment.isEstimateComplete).toBe(false);
    expect(run1.snapshot.investment.unpricedServiceNames).toContain(
      'Workplace Stress Management & Resilience Sessions',
    );
    expect(
      run1.snapshot.defaultExclusions.some((ex) => ex.includes('Unpriced services')),
    ).toBe(true);

    // Value-Added webinar separated when included, and omitted when removed
    expect(run1.snapshot.valueAddedServices).toHaveLength(1);
    const withoutWebinars = {
      ...phase10State,
      services: phase10State.services.filter(
        (s) => s.serviceId !== 'cat-pw-awareness-webinars',
      ),
    };
    const withoutWebinarsPricing = calculatePackagePricing(withoutWebinars);
    const noVasQuote = buildQuotationSnapshot({
      sourceMode: 'phase10_customised',
      assessmentData: SAMPLE_ASSESSMENT,
      preferredRecommendation: rec,
      phase10State: withoutWebinars,
      phase10Pricing: withoutWebinarsPricing,
      phase11State: null,
      phase11Consolidated: null,
      version: 2,
      generatedDateIso: '2026-11-30',
    });
    expect(noVasQuote.snapshot.valueAddedServices).toHaveLength(0);
  });

  it('generates Phase 11 segmented quotation reconciling consolidated cost, tier/segment layers, and unallocated workforce disclosure', () => {
    const { rec, phase10State, phase10Pricing, phase11State } = buildFixtures();
    // Under-allocate first segment so 30 employees are unallocated
    const underAllocatedPhase11 = {
      ...phase11State,
      segments: phase11State.segments.map((seg, idx) =>
        idx === 0 ? { ...seg, employeeCount: seg.employeeCount - 30 } : seg,
      ),
    };
    const underConsolidated = calculateSegmentedProgrammeCost(
      underAllocatedPhase11,
      phase10Pricing.estimatedTotalProgrammeCostInr,
      phase10Pricing.estimatedTotalProgrammeCostInr,
    );

    const { snapshot } = buildQuotationSnapshot({
      sourceMode: 'phase11_segmented',
      assessmentData: SAMPLE_ASSESSMENT,
      preferredRecommendation: rec,
      phase10State,
      phase10Pricing,
      phase11State: underAllocatedPhase11,
      phase11Consolidated: underConsolidated,
      version: 2,
      generatedDateIso: '2026-11-30',
    });

    expect(snapshot.sourceMode).toBe('phase11_segmented');
    expect(snapshot.corporate.totalEmployeeCount).toBe(200);
    expect(snapshot.corporate.coveredEmployeeCount).toBe(170);
    expect(snapshot.corporate.unallocatedEmployeeCount).toBe(30);
    expect(snapshot.segmentBreakdown).toHaveLength(3);
    expect(snapshot.investment.totalIndicativeCostInr).toBe(
      underConsolidated.consolidatedTotalCostInr,
    );
    expect(snapshot.investment.layerBreakdown).toEqual({
      corporateWideCostInr: underConsolidated.corporateWideCostInr,
      tierSpecificCostInr: underConsolidated.tierSpecificCostInr,
      segmentSpecificCostInr: underConsolidated.segmentSpecificCostInr,
    });
    expect(
      snapshot.defaultAssumptions.some((a) =>
        a.includes('30 of 200 corporate employees'),
      ),
    ).toBe(true);
    // Page 2 groups deduplicated and labelled A., B., ...
    expect(snapshot.serviceGroups[0]?.groupCode).toBe('A');
  });

  it('handles missing optional corporate metadata gracefully and detects stale upstream configuration changes', () => {
    const sparseAssessment: AssessmentData = {
      ...INITIAL_ASSESSMENT_DATA,
      organisationName: '',
      industry: '',
      employeeCount: '100',
      wellnessObjectives: ['mental_wellbeing'],
      existingProgrammes: ['none'],
      programmeDuration: '12_months',
    };
    const { rec, phase10State, phase10Pricing, phase11State, phase11Consolidated } =
      buildFixtures(sparseAssessment);

    const { snapshot } = buildQuotationSnapshot({
      sourceMode: 'phase10_customised',
      assessmentData: sparseAssessment,
      preferredRecommendation: rec,
      phase10State,
      phase10Pricing,
      phase11State,
      phase11Consolidated,
      version: 1,
      generatedDateIso: '2026-11-30',
    });

    expect(snapshot.corporate.organisationName).toBe('Corporate Organisation');
    expect(snapshot.corporate.industry).toBe('');
    expect(buildQuotationReferenceCode('', '2026-11-30', 1)).toBe(
      'WB-Q-20261130-CORP-V1',
    );

    // Changing Phase 10 headcount produces a distinct source fingerprint (stale detection)
    const fpBefore = buildQuotationSourceFingerprint(
      'phase10_customised',
      sparseAssessment,
      phase10State,
      phase11State,
    );
    const modifiedPhase10 = { ...phase10State, eligibleEmployeeCount: 150 };
    const fpAfter = buildQuotationSourceFingerprint(
      'phase10_customised',
      sparseAssessment,
      modifiedPhase10,
      phase11State,
    );
    expect(fpAfter).not.toBe(fpBefore);
  });
});
