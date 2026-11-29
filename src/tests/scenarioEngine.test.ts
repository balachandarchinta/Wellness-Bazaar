import { describe, expect, it } from 'vitest';
import { SAMPLE_SCENARIO_INPUTS } from '../data/scenarios';
import { processScenario } from '../domain/scenarios/processScenario';
import { serializeDatasetToCsv } from '../utils/csvExport';

describe('Phase 5 scenario processing engine', () => {
  it('calculates Scenario A (Budget-led) totals deterministically for annual, pro-rata, total, and undecided modes', () => {
    const first = processScenario('budget_led', SAMPLE_SCENARIO_INPUTS.budget_led);
    const second = processScenario('budget_led', SAMPLE_SCENARIO_INPUTS.budget_led);
    expect(first).toEqual(second);
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(
        first.output.headlineMetrics.find((m) => m.id === 'total-budget')?.value,
      ).toBe('₹12,00,000 / year');
      expect(first.output.calculationSteps[0]?.result).toBe('₹12,00,000 / year');
    }

    // 6-month linear pro-rata calculation
    const sixMonth = processScenario('budget_led', {
      ...SAMPLE_SCENARIO_INPUTS.budget_led,
      programmeDuration: '6_months',
    });
    expect(sixMonth.ok).toBe(true);
    if (sixMonth.ok) {
      expect(
        sixMonth.output.calculationSteps.some((step) => step.result === '₹6,00,000'),
      ).toBe(true);
    }

    // Total programme mode divides by employee count cleanly
    const totalMode = processScenario('budget_led', {
      ...SAMPLE_SCENARIO_INPUTS.budget_led,
      employeeCount: '500',
      budgetMode: 'total_programme',
      budgetAmountInr: '1500000',
    });
    expect(totalMode.ok).toBe(true);
    if (totalMode.ok) {
      expect(
        totalMode.output.headlineMetrics.find((m) => m.id === 'budget-per-employee')
          ?.value,
      ).toBe('~₹3,000 / employee');
    }

    // Undecided budget handles missing figures transparently
    const undecided = processScenario('budget_led', {
      ...SAMPLE_SCENARIO_INPUTS.budget_led,
      budgetMode: 'undecided',
      budgetAmountInr: '',
    });
    expect(undecided.ok).toBe(true);
    if (undecided.ok) {
      expect(
        undecided.output.headlineMetrics.find((m) => m.id === 'total-budget')?.value,
      ).toMatch(/Not calculated/i);
    }
  });

  it('analyses Scenario B (Existing Programme) overlaps and clarifications without assuming unreported benefits are absent', () => {
    const result = processScenario(
      'existing_programme',
      SAMPLE_SCENARIO_INPUTS.existing_programme,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      const overlapGroup = result.output.findings.find(
        (group) => group.id === 'potential-overlap',
      );
      expect(overlapGroup?.items.join(' ')).toMatch(/Fitness and physical activity/i);
      expect(result.output.assumptions.join(' ')).toMatch(
        /never treated as proof that the organisation lacks/i,
      );
      expect(result.output.clarificationsNeeded.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('computes Scenario C (OPD-led) non-actuarial family reach and benefit trade-offs', () => {
    const result = processScenario('opd_led', SAMPLE_SCENARIO_INPUTS.opd_led);
    expect(result.ok).toBe(true);
    if (result.ok) {
      // 500 employees * 2.5x–3.5x = 1,250 – 1,750 lives
      expect(
        result.output.headlineMetrics.find((m) => m.id === 'family-reach')?.value,
      ).toBe('1,250 – 1,750 lives');
      expect(result.output.limitations.join(' ')).toMatch(/No actuarial premiums/i);
    }

    const empOnly = processScenario('opd_led', {
      ...SAMPLE_SCENARIO_INPUTS.opd_led,
      familyCoverage: 'employee_only',
    });
    expect(empOnly.ok).toBe(true);
    if (empOnly.ok) {
      expect(
        empOnly.output.headlineMetrics.find((m) => m.id === 'family-reach')?.value,
      ).toBe('500 lives');
    }
  });

  it('processes Scenario D (Preventive Health) delivery constraints without clinical risk inference', () => {
    const result = processScenario(
      'preventive_health',
      SAMPLE_SCENARIO_INPUTS.preventive_health,
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      // 600 employees / 15 locations = 40 employees / site
      expect(
        result.output.calculationSteps.some((step) =>
          step.result.includes('40 employees / site'),
        ),
      ).toBe(true);
      expect(result.output.limitations.join(' ')).toMatch(
        /does not infer disease prevalence/i,
      );
    }
  });

  it('rejects invalid or out-of-range scenario inputs safely', () => {
    const invalidEmp = processScenario('budget_led', {
      ...SAMPLE_SCENARIO_INPUTS.budget_led,
      employeeCount: '0',
    });
    expect(invalidEmp.ok).toBe(false);
    if (!invalidEmp.ok) {
      expect(invalidEmp.errors.employeeCount).toBeDefined();
    }

    const invalidBudget = processScenario('opd_led', {
      ...SAMPLE_SCENARIO_INPUTS.opd_led,
      budgetAmountInr: '-500',
    });
    expect(invalidBudget.ok).toBe(false);
    if (!invalidBudget.ok) {
      expect(invalidBudget.errors.budgetAmountInr).toBeDefined();
    }

    const invalidLocations = processScenario('preventive_health', {
      ...SAMPLE_SCENARIO_INPUTS.preventive_health,
      locationCount: 'abc',
    });
    expect(invalidLocations.ok).toBe(false);
    if (!invalidLocations.ok) {
      expect(invalidLocations.errors.locationCount).toBeDefined();
    }
  });

  it('serializes sample datasets to Excel-safe UTF-8 BOM CSV with formula-injection neutralization', () => {
    const csv = serializeDatasetToCsv(
      ['Org', 'Note'],
      [
        { Org: 'Acme, "India"', Note: '=CMD|calc' },
        { Org: 'Beta', Note: '+100' },
      ],
    );

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Acme, ""India"""');
    expect(csv).toContain("'=CMD|calc");
    expect(csv).toContain("'+100");
  });
});
