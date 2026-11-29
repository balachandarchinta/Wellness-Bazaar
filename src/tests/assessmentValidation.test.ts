import { describe, expect, it } from 'vitest';
import { INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import {
  ASSESSMENT_FIELD_LIMITS,
  formatBudgetSummary,
  hasAssessmentErrors,
  toggleExistingProgrammeSelection,
  validateAssessmentStep,
  validateCompleteAssessment,
} from '../domain/assessmentValidation';

describe('assessmentValidation domain logic', () => {
  it('requires a valid positive integer for employee count while keeping other organisation fields optional', () => {
    const emptyErrors = validateAssessmentStep('organisation', INITIAL_ASSESSMENT_DATA);
    expect(emptyErrors.employeeCount).toMatch(/approximate employee count/i);
    expect(emptyErrors.organisationName).toBeUndefined();
    expect(emptyErrors.industry).toBeUndefined();
    expect(emptyErrors.locationCount).toBeUndefined();

    const invalidNumberErrors = validateAssessmentStep('organisation', {
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '0',
      locationCount: '-2',
    });
    expect(invalidNumberErrors.employeeCount).toBeDefined();
    expect(invalidNumberErrors.locationCount).toBeDefined();

    const validErrors = validateAssessmentStep('organisation', {
      ...INITIAL_ASSESSMENT_DATA,
      employeeCount: '500',
    });
    expect(hasAssessmentErrors(validErrors)).toBe(false);
  });

  it('keeps optional workforce, objectives, existing programmes, and special requirements valid when empty and enforces length limits', () => {
    expect(
      hasAssessmentErrors(validateAssessmentStep('workforce', INITIAL_ASSESSMENT_DATA)),
    ).toBe(false);
    expect(
      hasAssessmentErrors(validateAssessmentStep('objectives', INITIAL_ASSESSMENT_DATA)),
    ).toBe(false);
    expect(
      hasAssessmentErrors(
        validateAssessmentStep('existing_programmes', INITIAL_ASSESSMENT_DATA),
      ),
    ).toBe(false);
    expect(
      hasAssessmentErrors(
        validateAssessmentStep('special_requirements', INITIAL_ASSESSMENT_DATA),
      ),
    ).toBe(false);

    const longTextErrors = validateAssessmentStep('special_requirements', {
      ...INITIAL_ASSESSMENT_DATA,
      specialRequirements: 'a'.repeat(ASSESSMENT_FIELD_LIMITS.specialRequirements + 1),
    });
    expect(longTextErrors.specialRequirements).toMatch(/at most 600 characters/i);
  });

  it('validates INR budget ranges and formats budget summaries cleanly', () => {
    expect(formatBudgetSummary(INITIAL_ASSESSMENT_DATA)).toBe('Budget not yet decided');

    const invertedRangeErrors = validateAssessmentStep('budget_duration', {
      ...INITIAL_ASSESSMENT_DATA,
      budgetMode: 'per_employee_annual',
      budgetMinInr: '5000',
      budgetMaxInr: '2000',
    });
    expect(invertedRangeErrors.budgetMaxInr).toMatch(/greater than or equal/i);

    const validBudgetData = {
      ...INITIAL_ASSESSMENT_DATA,
      budgetMode: 'per_employee_annual' as const,
      budgetMinInr: '2500',
      budgetMaxInr: '5000',
    };
    expect(
      hasAssessmentErrors(validateAssessmentStep('budget_duration', validBudgetData)),
    ).toBe(false);
    expect(formatBudgetSummary(validBudgetData)).toBe(
      '₹2,500 – ₹5,000 per employee / year (INR)',
    );
  });

  it('enforces mutual exclusivity between none/not_sure and active existing programmes', () => {
    let selected = toggleExistingProgrammeSelection([], 'opd_programme');
    selected = toggleExistingProgrammeSelection(selected, 'fitness_programme');
    expect(selected).toEqual(['opd_programme', 'fitness_programme']);

    selected = toggleExistingProgrammeSelection(selected, 'none');
    expect(selected).toEqual(['none']);

    selected = toggleExistingProgrammeSelection(selected, 'preventive_screening');
    expect(selected).toEqual(['preventive_screening']);
  });

  it('validates complete assessment across all steps', () => {
    expect(hasAssessmentErrors(validateCompleteAssessment(INITIAL_ASSESSMENT_DATA))).toBe(
      true,
    );
    expect(
      hasAssessmentErrors(
        validateCompleteAssessment({
          ...INITIAL_ASSESSMENT_DATA,
          employeeCount: '250',
        }),
      ),
    ).toBe(false);
  });
});
