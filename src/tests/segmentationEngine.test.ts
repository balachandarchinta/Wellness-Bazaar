import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import { PRICING_ESTIMATE_DISCLAIMER } from '../data/servicePricing';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import { buildBaselinePackageState } from '../domain/customisation/customisationEngine';
import { calculatePackagePricing } from '../domain/pricing/pricingEngine';
import { generateRecommendations } from '../domain/recommendations/recommendationEngine';
import {
  buildTierComparison,
  calculateSegmentedProgrammeCost,
} from '../domain/segmentation/segmentationCostEngine';
import { validateSegmentedProgramme } from '../domain/segmentation/segmentationValidation';
import { resolveSegmentAllocation } from '../domain/segmentation/serviceAllocation';
import {
  buildInitialSegmentedState,
  buildPhase10SnapshotKey,
} from '../domain/segmentation/tierBuilder';
import type { AssessmentData } from '../types/assessment';
import type { SegmentedProgrammeState } from '../types/segmentation';

const SAMPLE_ASSESSMENT: AssessmentData = {
  ...INITIAL_ASSESSMENT_DATA,
  organisationName: 'Vanguard Logistics',
  employeeCount: '200',
  workforceType: 'desk_based',
  locationScope: 'multi',
  workforceDistribution: 'Hybrid across 4 offices',
  wellnessObjectives: ['mental_wellbeing', 'preventive_screening'],
  existingProgrammes: ['none'],
  programmeDuration: '12_months',
};

function buildPhase10Fixture() {
  const profile = analyseWellnessNeeds(SAMPLE_ASSESSMENT);
  const run = generateRecommendations(SAMPLE_ASSESSMENT, profile);
  const rec = run.recommendations[0];
  if (!rec) {
    throw new Error('Expected at least one recommendation.');
  }
  const phase10State = buildBaselinePackageState(
    rec,
    SAMPLE_ASSESSMENT,
    run.contextFingerprint,
  );
  const phase10Pricing = calculatePackagePricing(phase10State);
  return { rec, phase10State, phase10Pricing };
}

describe('Phase 11 segmentation validation, tiering, allocation & consolidated cost engine', () => {
  it('initialises editable default tiers and segments summing to 100% of Phase 10 workforce without mutating Phase 10', () => {
    const { phase10State, phase10Pricing } = buildPhase10Fixture();
    const snapshotBefore = buildPhase10SnapshotKey(phase10State);

    const segmented = buildInitialSegmentedState(phase10State);
    const validation = validateSegmentedProgramme(segmented);
    const consolidated = calculateSegmentedProgrammeCost(
      segmented,
      phase10Pricing.estimatedTotalProgrammeCostInr,
      phase10Pricing.estimatedTotalProgrammeCostInr,
    );

    expect(buildPhase10SnapshotKey(phase10State)).toBe(snapshotBefore);
    expect(segmented.tiers).toHaveLength(3);
    expect(segmented.segments).toHaveLength(3);
    expect(validation.isValid).toBe(true);
    expect(validation.workforceStatus).toBe('exact');
    expect(validation.allocatedEmployeeCount).toBe(200);
    expect(validation.unallocatedEmployeeCount).toBe(0);
    expect(consolidated.disclaimer).toBe(PRICING_ESTIMATE_DISCLAIMER);

    // Exact additive consolidated identity (zero double counting)
    expect(consolidated.consolidatedTotalCostInr).toBe(
      consolidated.corporateWideCostInr +
        consolidated.tierSpecificCostInr +
        consolidated.segmentSpecificCostInr,
    );
    const contribSum = consolidated.serviceContributions.reduce(
      (sum, item) => sum + item.totalCostInr,
      0,
    );
    expect(contribSum).toBe(consolidated.consolidatedTotalCostInr);
  });

  it('prevents double counting across corporate-wide, tier-level, and segment-specific layers and prices corporate events once', () => {
    const state: SegmentedProgrammeState = {
      baseTemplateId: 'tpl-mental-wellness',
      contextFingerprint: 'fp-nodouble',
      phase10SnapshotKey: 'snap-1',
      durationMonths: 12,
      corporateWorkforceCount: 100,
      corporateWideServices: [
        // ₹600/emp/yr × 100 = ₹60,000
        {
          serviceId: 'cat-mw-eap-counselling',
          source: 'template_core',
          isMandatory: true,
          componentRole: 'Core EAP',
          deliveryMode: 'digital',
          cadence: 'continuous',
          participationPercent: 100,
          quantity: 1,
        },
        // Org-level event: 4 × ₹30,000 = ₹1,20,000 (must NOT be multiplied by 2 segments)
        {
          serviceId: 'cat-pw-awareness-webinars',
          source: 'template_optional',
          isMandatory: false,
          componentRole: 'Webinars',
          deliveryMode: 'digital',
          cadence: 'quarterly',
          participationPercent: 100,
          quantity: 4,
        },
        // Unpriced corporate-wide service
        {
          serviceId: 'cat-mw-resilience-sessions',
          source: 'template_core',
          isMandatory: true,
          componentRole: 'Resilience',
          deliveryMode: 'hybrid',
          cadence: 'quarterly',
          participationPercent: 100,
          quantity: 4,
        },
      ],
      tiers: [
        {
          id: 'tier-a',
          name: 'Tier A',
          description: 'Base',
          isIllustrativeDefault: false,
          services: [
            // Intentionally duplicated with corporate-wide — MUST be ignored by allocation & pricing
            {
              serviceId: 'cat-mw-eap-counselling',
              inclusion: 'included',
              deliveryMode: 'digital',
              cadence: 'continuous',
              participationPercent: 100,
              quantity: 1,
            },
            // Genuine tier-specific service: ₹550/emp/yr × 100%
            {
              serviceId: 'cat-dw-habit-platform',
              inclusion: 'included',
              deliveryMode: 'digital',
              cadence: 'continuous',
              participationPercent: 100,
              quantity: 1,
            },
          ],
        },
        {
          id: 'tier-b',
          name: 'Tier B',
          description: 'Lean',
          isIllustrativeDefault: false,
          services: [],
        },
      ],
      segments: [
        {
          id: 'seg-1',
          name: 'Office Team',
          description: 'Office',
          employeeCount: 60,
          tierId: 'tier-a',
          additionalServices: [
            // Duplicate of tier service — MUST be skipped
            {
              serviceId: 'cat-dw-habit-platform',
              inclusion: 'included',
              deliveryMode: 'digital',
              cadence: 'continuous',
              participationPercent: 100,
              quantity: 1,
            },
            // Genuine segment-specific service: Gym ₹600/mo × 50% (30) × 12m = ₹2,16,000
            {
              serviceId: 'cat-fit-gym-membership',
              inclusion: 'optional',
              deliveryMode: 'hybrid',
              cadence: 'monthly',
              participationPercent: 50,
              quantity: 1,
            },
          ],
          excludedServiceIds: [],
        },
        {
          id: 'seg-2',
          name: 'Field Team',
          description: 'Field',
          employeeCount: 40,
          tierId: 'tier-b',
          additionalServices: [],
          // Exclude EAP for Field Team -> EAP should only cover 60 employees (₹36,000)
          excludedServiceIds: ['cat-mw-eap-counselling'],
        },
      ],
    };

    const [firstSeg] = state.segments;
    if (!firstSeg) {
      throw new Error('Expected first segment.');
    }
    const seg1Plan = resolveSegmentAllocation(
      firstSeg,
      state.tiers[0],
      state.corporateWideServices,
    );
    // EAP is only in corporateWideEntries, NOT in tierSpecificEntries
    expect(
      seg1Plan.tierSpecificEntries.some((e) => e.serviceId === 'cat-mw-eap-counselling'),
    ).toBe(false);
    // Habit platform is only in tierSpecificEntries, NOT in segmentSpecificEntries
    expect(
      seg1Plan.segmentSpecificEntries.some(
        (e) => e.serviceId === 'cat-dw-habit-platform',
      ),
    ).toBe(false);

    const run1 = calculateSegmentedProgrammeCost(state, 500_000, 500_000);
    const run2 = calculateSegmentedProgrammeCost(state, 500_000, 500_000);
    expect(run1).toEqual(run2);

    // Corporate-Wide: EAP (60 × ₹600 = ₹36,000) + Webinars (4 × ₹30,000 = ₹1,20,000) = ₹1,56,000
    expect(run1.corporateWideCostInr).toBe(156_000);
    // Tier-Specific: Office (60 × ₹550 = ₹33,000)
    expect(run1.tierSpecificCostInr).toBe(33_000);
    // Segment-Specific: Office Gym (30 × ₹600 × 12 = ₹2,16,000)
    expect(run1.segmentSpecificCostInr).toBe(216_000);
    // Consolidated total = 156,000 + 33,000 + 216,000 = ₹4,05,000
    expect(run1.consolidatedTotalCostInr).toBe(405_000);
    expect(run1.isEstimateComplete).toBe(false);
    expect(run1.unpricedServiceNames).toEqual([
      'Workplace Stress Management & Resilience Sessions',
    ]);
  });

  it('does not imply coverage or charge for unallocated employees and flags over-allocation & duplicate names', () => {
    const baseState: SegmentedProgrammeState = {
      baseTemplateId: 'tpl-mental-wellness',
      contextFingerprint: 'fp-alloc',
      phase10SnapshotKey: 'snap-alloc',
      durationMonths: 12,
      corporateWorkforceCount: 200,
      corporateWideServices: [
        {
          serviceId: 'cat-mw-eap-counselling',
          source: 'template_core',
          isMandatory: true,
          componentRole: 'Core EAP',
          deliveryMode: 'digital',
          cadence: 'continuous',
          participationPercent: 100,
          quantity: 1,
        },
      ],
      tiers: [
        {
          id: 'tier-1',
          name: 'Core',
          description: 'Core tier',
          isIllustrativeDefault: false,
          services: [],
        },
      ],
      segments: [
        {
          id: 'seg-a',
          name: 'HQ Staff',
          description: 'HQ',
          employeeCount: 120,
          tierId: 'tier-1',
          additionalServices: [],
          excludedServiceIds: [],
        },
      ],
    };

    // Under-allocated: 120 of 200 allocated -> 80 unallocated -> EAP priced ONLY for 120 (₹72,000, NOT ₹1,20,000)
    const underValidation = validateSegmentedProgramme(baseState);
    expect(underValidation.isValid).toBe(true);
    expect(underValidation.workforceStatus).toBe('under_allocated');
    expect(underValidation.unallocatedEmployeeCount).toBe(80);
    expect(underValidation.warnings.length).toBeGreaterThanOrEqual(1);

    const underCost = calculateSegmentedProgrammeCost(baseState, 120_000, 120_000);
    expect(underCost.corporateWideCostInr).toBe(72_000);
    expect(underCost.allocatedEmployeeCount).toBe(120);
    expect(underCost.unallocatedEmployeeCount).toBe(80);

    // Over-allocated + duplicate segment name -> invalid with clear fieldErrors
    const overState: SegmentedProgrammeState = {
      ...baseState,
      segments: [
        ...baseState.segments,
        {
          id: 'seg-b',
          name: 'hq staff',
          description: 'Duplicate name',
          employeeCount: 150,
          tierId: 'tier-1',
          additionalServices: [],
          excludedServiceIds: [],
        },
      ],
    };
    const overValidation = validateSegmentedProgramme(overState);
    expect(overValidation.isValid).toBe(false);
    expect(overValidation.workforceStatus).toBe('over_allocated');
    expect(overValidation.overAllocatedByCount).toBe(70);
    expect(overValidation.fieldErrors.workforceAllocation).toBeTruthy();
    expect(overValidation.fieldErrors['segment-name-seg-b']).toBeTruthy();
  });

  it('rejects inactive catalogue services in validation and builds explainable tier comparisons', () => {
    const { phase10State, phase10Pricing } = buildPhase10Fixture();
    const segmented = buildInitialSegmentedState(phase10State);
    const consolidated = calculateSegmentedProgrammeCost(
      segmented,
      phase10Pricing.estimatedTotalProgrammeCostInr,
      phase10Pricing.estimatedTotalProgrammeCostInr,
    );

    const comparison = buildTierComparison(segmented, consolidated);
    expect(comparison.tiers).toHaveLength(3);
    expect(comparison.sharedServiceNames.length).toBeGreaterThanOrEqual(1);
    expect(comparison.differentiatingServiceNames.length).toBeGreaterThanOrEqual(1);
    expect(comparison.serviceRows.some((r) => r.hasDifference)).toBe(true);

    // Inactive catalogue service validation
    const inactiveCatalog = CATALOGUE_SERVICES.map((s) =>
      s.id === 'cat-diag-annual-checkup' ? { ...s, status: 'inactive' as const } : s,
    );
    const inactiveCheck = validateSegmentedProgramme(segmented, inactiveCatalog);
    expect(inactiveCheck.isValid).toBe(false);
    expect(inactiveCheck.errors.some((err) => err.includes('missing or inactive'))).toBe(
      true,
    );
  });
});
