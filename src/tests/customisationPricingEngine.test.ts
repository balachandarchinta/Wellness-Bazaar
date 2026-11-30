import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import { CATALOGUE_SERVICES } from '../data/catalogue';
import {
  PRICING_ESTIMATE_DISCLAIMER,
  SERVICE_PRICING_RULES,
} from '../data/servicePricing';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import {
  buildBaselinePackageState,
  buildOptionalServiceConfig,
  checkCatalogueServiceEligibility,
  computeCustomisationDiff,
  validateCustomisedPackage,
} from '../domain/customisation/customisationEngine';
import {
  calculatePackagePricing,
  formatInrAmount,
} from '../domain/pricing/pricingEngine';
import { validatePricingDataset } from '../domain/pricing/pricingValidation';
import { generateRecommendations } from '../domain/recommendations/recommendationEngine';
import type { AssessmentData } from '../types/assessment';
import type { CustomisedPackageState } from '../types/customisation';
import type { ProgrammeRecommendation } from '../types/recommendation';

const SAMPLE_ASSESSMENT: AssessmentData = {
  ...INITIAL_ASSESSMENT_DATA,
  organisationName: 'Meridian Analytics',
  employeeCount: '200',
  workforceType: 'desk_based',
  locationScope: 'multi',
  workforceDistribution: 'Hybrid across 3 cities',
  wellnessObjectives: ['mental_wellbeing', 'preventive_screening'],
  existingProgrammes: ['none'],
  programmeDuration: '12_months',
};

function getRecommendationFor(templateId: string): {
  recommendation: ProgrammeRecommendation;
  contextFingerprint: string;
} {
  const profile = analyseWellnessNeeds(SAMPLE_ASSESSMENT);
  const run = generateRecommendations(SAMPLE_ASSESSMENT, profile);
  const recommendation = run.recommendations.find((r) => r.templateId === templateId);
  if (!recommendation) {
    throw new Error(`Expected recommendation for template ${templateId}.`);
  }
  return { recommendation, contextFingerprint: run.contextFingerprint };
}

describe('Phase 10 pricing dataset integrity & calculation engine', () => {
  it('validates the pricing dataset across all active Phase 6 catalogue services with zero issues', () => {
    const issues = validatePricingDataset(SERVICE_PRICING_RULES, CATALOGUE_SERVICES);
    expect(issues).toEqual([]);
  });

  it('computes deterministic, non-double-counted pricing across all 5 unit models and unpriced services', () => {
    const state: CustomisedPackageState = {
      baseTemplateId: 'tpl-preventive-health',
      contextFingerprint: 'fp-test',
      durationMonths: 12,
      eligibleEmployeeCount: 100,
      services: [
        // per_employee_per_month: ₹600/emp/mo × 50% (50) × 12m = ₹3,60,000
        {
          serviceId: 'cat-fit-gym-membership',
          source: 'template_optional',
          isMandatory: false,
          componentRole: 'Fitness Access',
          deliveryMode: 'hybrid',
          cadence: 'monthly',
          participationPercent: 50,
          quantity: 1,
        },
        // per_employee_per_year: ₹600/emp/yr × 100% (100) × (12/12) = ₹60,000
        {
          serviceId: 'cat-mw-eap-counselling',
          source: 'template_core',
          isMandatory: true,
          mandatoryReason: 'Core anchor',
          componentRole: 'Core EAP',
          deliveryMode: 'digital',
          cadence: 'continuous',
          participationPercent: 100,
          quantity: 1,
        },
        // per_participant_one_time: ₹1,650 × 60% (60) = ₹99,000
        {
          serviceId: 'cat-diag-annual-checkup',
          source: 'template_core',
          isMandatory: true,
          mandatoryReason: 'Core screening',
          componentRole: 'Annual Check-Up',
          deliveryMode: 'home_collection',
          cadence: 'one_time',
          participationPercent: 60,
          quantity: 1,
        },
        // per_participant_per_cycle (6m cycle): ₹2,500 × 10% (10) × (12/6) = ₹50,000
        {
          serviceId: 'cat-nl-weight-lifestyle',
          source: 'catalogue_addon',
          isMandatory: false,
          componentRole: 'Lifestyle Cohort',
          deliveryMode: 'digital',
          cadence: 'monthly',
          participationPercent: 10,
          quantity: 1,
        },
        // per_event: 4 events × ₹30,000 = ₹1,20,000
        {
          serviceId: 'cat-pw-awareness-webinars',
          source: 'catalogue_addon',
          isMandatory: false,
          componentRole: 'Webinars',
          deliveryMode: 'hybrid',
          cadence: 'quarterly',
          participationPercent: 100,
          quantity: 4,
        },
        // Intentionally unpriced Phase 6 service
        {
          serviceId: 'cat-pw-onsite-health-camp',
          source: 'template_optional',
          isMandatory: false,
          componentRole: 'Camp',
          deliveryMode: 'onsite',
          cadence: 'one_time',
          participationPercent: 100,
          quantity: 1,
        },
        // Defensive duplicate entry — must NOT be double counted
        {
          serviceId: 'cat-mw-eap-counselling',
          source: 'template_core',
          isMandatory: true,
          componentRole: 'Duplicate EAP',
          deliveryMode: 'digital',
          cadence: 'continuous',
          participationPercent: 100,
          quantity: 1,
        },
      ],
    };

    const run1 = calculatePackagePricing(state);
    const run2 = calculatePackagePricing(state);

    expect(run1).toEqual(run2);
    expect(run1.lineItems).toHaveLength(6); // duplicate stripped
    expect(run1.pricedServiceCount).toBe(5);
    expect(run1.unpricedServiceCount).toBe(1);
    expect(run1.isEstimateComplete).toBe(false);
    expect(run1.unpricedServiceNames).toEqual(['On-Site Workplace Health Camp']);

    // Total = 360000 + 60000 + 99000 + 50000 + 120000 = 689000
    expect(run1.estimatedTotalProgrammeCostInr).toBe(689_000);
    expect(run1.coreServicesTotalInr).toBe(60_000 + 99_000);
    expect(run1.optionalServicesTotalInr).toBe(360_000 + 50_000 + 120_000);
    expect(run1.coreServicesTotalInr + run1.optionalServicesTotalInr).toBe(
      run1.estimatedTotalProgrammeCostInr,
    );

    // Recurrence split matches total with zero double counting
    expect(run1.recurrenceTotals).toEqual({
      monthlyRecurringInr: 360_000,
      annualRecurringInr: 60_000,
      oneTimeInr: 120_000,
      utilisationBasedInr: 99_000 + 50_000,
    });
    const recurrenceSum =
      run1.recurrenceTotals.monthlyRecurringInr +
      run1.recurrenceTotals.annualRecurringInr +
      run1.recurrenceTotals.oneTimeInr +
      run1.recurrenceTotals.utilisationBasedInr;
    expect(recurrenceSum).toBe(run1.estimatedTotalProgrammeCostInr);

    // Per-eligible and per-participating metrics
    expect(run1.costPerEligibleEmployeeInr).toBe(6890);
    // Participating counts = [50, 100, 60, 10] -> avg = 55 -> 689000 / 55
    expect(run1.averageParticipatingEmployees).toBe(55);
    expect(run1.costPerParticipatingEmployeeInr).toBe(Math.round(689_000 / 55));

    // Exact mandatory disclaimer and INR formatting (positive & negative deltas)
    expect(run1.disclaimer).toBe(PRICING_ESTIMATE_DISCLAIMER);
    expect(formatInrAmount(run1.estimatedTotalProgrammeCostInr)).toBe('₹6,89,000');
    expect(formatInrAmount(-120_000)).toBe('-₹1,20,000');
  });

  it('pro-rates annual per-employee fees cleanly for 6-month programmes without multiplying one-time costs', () => {
    const state: CustomisedPackageState = {
      baseTemplateId: 'tpl-mental-wellness',
      contextFingerprint: 'fp-6m',
      durationMonths: 6,
      eligibleEmployeeCount: 100,
      services: [
        // per_employee_per_year: ₹600 × 100 × (6/12) = ₹30,000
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
        // per_participant_one_time: ₹1,650 × 50% (50) = ₹82,500 (unchanged by duration)
        {
          serviceId: 'cat-diag-annual-checkup',
          source: 'catalogue_addon',
          isMandatory: false,
          componentRole: 'Checkup',
          deliveryMode: 'home_collection',
          cadence: 'one_time',
          participationPercent: 50,
          quantity: 1,
        },
      ],
    };

    const summary = calculatePackagePricing(state);
    expect(summary.isEstimateComplete).toBe(true);
    expect(summary.estimatedTotalProgrammeCostInr).toBe(112_500);
    expect(summary.estimatedMonthlyCostInr).toBe(Math.round(112_500 / 6));
  });
});

describe('Phase 10 customisation rules, validation & original-vs-customised diff', () => {
  it('initialises cleanly from Phase 9 preferred recommendation and enforces mandatory core protection', () => {
    const { recommendation, contextFingerprint } = getRecommendationFor(
      'tpl-preventive-health',
    );
    const baseline = buildBaselinePackageState(
      recommendation,
      SAMPLE_ASSESSMENT,
      contextFingerprint,
    );

    expect(baseline.eligibleEmployeeCount).toBe(200);
    expect(baseline.durationMonths).toBe(12);
    expect(validateCustomisedPackage(baseline, recommendation).isValid).toBe(true);

    // Attempting to remove a mandatory core service fails validation
    const withoutCore: CustomisedPackageState = {
      ...baseline,
      services: baseline.services.filter((s) => !s.isMandatory),
    };
    const invalidCoreResult = validateCustomisedPackage(withoutCore, recommendation);
    expect(invalidCoreResult.isValid).toBe(false);
    expect(
      invalidCoreResult.errors.some((err) => err.includes('cannot be removed')),
    ).toBe(true);
  });

  it('checks catalogue add-on eligibility and rejects inactive, unknown, or duplicate services', () => {
    const { recommendation, contextFingerprint } =
      getRecommendationFor('tpl-mental-wellness');
    const baseline = buildBaselinePackageState(
      recommendation,
      SAMPLE_ASSESSMENT,
      contextFingerprint,
    );

    // Duplicate check
    expect(
      checkCatalogueServiceEligibility('cat-mw-eap-counselling', baseline).eligible,
    ).toBe(false);

    // Unknown service check
    expect(
      checkCatalogueServiceEligibility('cat-nonexistent-service', baseline).eligible,
    ).toBe(false);

    // Inactive service check
    const inactiveCatalog = CATALOGUE_SERVICES.map((s) =>
      s.id === 'cat-fit-gym-membership' ? { ...s, status: 'inactive' as const } : s,
    );
    expect(
      checkCatalogueServiceEligibility(
        'cat-fit-gym-membership',
        baseline,
        inactiveCatalog,
      ).eligible,
    ).toBe(false);

    // Eligible active add-on check
    expect(
      checkCatalogueServiceEligibility('cat-fit-gym-membership', baseline).eligible,
    ).toBe(true);
  });

  it('validates invalid headcount, participation percentage, quantity, and unsupported duration', () => {
    const { recommendation, contextFingerprint } = getRecommendationFor(
      'tpl-preventive-health',
    );
    const baseline = buildBaselinePackageState(
      recommendation,
      SAMPLE_ASSESSMENT,
      contextFingerprint,
    );

    const invalidState: CustomisedPackageState = {
      ...baseline,
      durationMonths: 3, // Preventive Health supports 6 and 12 months only
      eligibleEmployeeCount: 0,
      services: baseline.services.map((s, idx) =>
        idx === 0 ? { ...s, participationPercent: 120, quantity: 0 } : s,
      ),
    };

    const result = validateCustomisedPackage(invalidState, recommendation);
    expect(result.isValid).toBe(false);
    expect(result.fieldErrors.durationMonths).toBeTruthy();
    expect(result.fieldErrors.eligibleEmployeeCount).toBeTruthy();
    const firstId = baseline.services[0]?.serviceId ?? '';
    expect(result.fieldErrors[`participation-${firstId}`]).toBeTruthy();
    expect(result.fieldErrors[`quantity-${firstId}`]).toBeTruthy();
  });

  it('computes accurate original-vs-customised diff when optional services, add-ons, headcount, and duration change', () => {
    const { recommendation, contextFingerprint } = getRecommendationFor(
      'tpl-preventive-health',
    );
    const baseline = buildBaselinePackageState(
      recommendation,
      SAMPLE_ASSESSMENT,
      contextFingerprint,
    );
    const baselinePricing = calculatePackagePricing(baseline);

    const addonService = CATALOGUE_SERVICES.find(
      (s) => s.id === 'cat-fit-gym-membership',
    );
    if (!addonService) {
      throw new Error('Expected cat-fit-gym-membership in catalogue.');
    }

    const removedOptional = baseline.services.find((s) => !s.isMandatory);
    if (!removedOptional) {
      throw new Error('Expected at least one optional service in preventive health.');
    }

    const customised: CustomisedPackageState = {
      ...baseline,
      eligibleEmployeeCount: 250,
      durationMonths: 6,
      services: [
        ...baseline.services.filter((s) => s.serviceId !== removedOptional.serviceId),
        buildOptionalServiceConfig(addonService, recommendation),
      ],
    };
    const customisedPricing = calculatePackagePricing(customised);

    const diff = computeCustomisationDiff(
      baseline,
      customised,
      baselinePricing,
      customisedPricing,
    );

    expect(diff.hasChanges).toBe(true);
    expect(diff.addedServiceNames).toEqual([addonService.name]);
    expect(diff.removedOptionalServiceNames).toHaveLength(1);
    expect(diff.changes.some((c) => c.kind === 'duration_changed')).toBe(true);
    expect(diff.changes.some((c) => c.kind === 'headcount_changed')).toBe(true);
    expect(diff.costDeltaInr).toBe(
      customisedPricing.estimatedTotalProgrammeCostInr -
        baselinePricing.estimatedTotalProgrammeCostInr,
    );
  });
});
