import {
  BUDGET_MODE_OPTIONS,
  EXISTING_PROGRAMME_OPTIONS,
  LOCATION_SCOPE_OPTIONS,
  PROGRAMME_DURATION_OPTIONS,
  WELLNESS_OBJECTIVE_OPTIONS,
  WORKFORCE_PROFILE_OPTIONS,
} from '../data/assessment';
import type {
  AssessmentData,
  AssessmentErrors,
  AssessmentStepId,
  ExistingProgrammeId,
  LabeledOption,
} from '../types/assessment';
import { sanitizeText, validatePositiveInteger } from './inputValidation';

export const ASSESSMENT_FIELD_LIMITS = {
  organisationName: 120,
  industry: 80,
  workforceTypeOther: 100,
  workforceContext: 160,
  additionalPriorities: 300,
  existingProgrammeNotes: 400,
  specialRequirements: 600,
  maxEmployeeCount: 1_000_000,
  maxLocationCount: 10_000,
  maxBudgetInr: 1_000_000_000,
} as const;

const EXCLUSIVE_EXISTING_PROGRAMME_IDS = new Set<ExistingProgrammeId>([
  'none',
  'not_sure',
]);

function validateOptionalTextLength(
  value: string,
  label: string,
  maxLength: number,
): string | undefined {
  const cleaned = sanitizeText(value);
  if (cleaned.length > maxLength) {
    return `${label} must be at most ${String(maxLength)} characters.`;
  }
  return undefined;
}

function validateOptionalPositiveInt(
  rawValue: string,
  label: string,
  max: number,
): string | undefined {
  const cleaned = rawValue.trim();
  if (cleaned.length === 0) {
    return undefined;
  }

  const result = validatePositiveInteger(cleaned, { label, min: 1, max });
  return result.ok ? undefined : result.error;
}

/**
 * Pure domain validation for a single assessment step.
 * Keeps optional fields optional while enforcing safe numeric and text bounds.
 */
export function validateAssessmentStep(
  stepId: AssessmentStepId,
  data: AssessmentData,
): AssessmentErrors {
  const errors: AssessmentErrors = {};

  switch (stepId) {
    case 'organisation': {
      const orgNameError = validateOptionalTextLength(
        data.organisationName,
        'Organisation name',
        ASSESSMENT_FIELD_LIMITS.organisationName,
      );
      if (orgNameError) {
        errors.organisationName = orgNameError;
      }

      const industryError = validateOptionalTextLength(
        data.industry,
        'Industry',
        ASSESSMENT_FIELD_LIMITS.industry,
      );
      if (industryError) {
        errors.industry = industryError;
      }

      const employeeResult = validatePositiveInteger(data.employeeCount, {
        label: 'Employee count',
        min: 1,
        max: ASSESSMENT_FIELD_LIMITS.maxEmployeeCount,
      });
      if (!employeeResult.ok) {
        errors.employeeCount =
          data.employeeCount.trim().length === 0
            ? 'Please enter an approximate employee count (at least 1).'
            : employeeResult.error;
      }

      const locationCountError = validateOptionalPositiveInt(
        data.locationCount,
        'Number of locations',
        ASSESSMENT_FIELD_LIMITS.maxLocationCount,
      );
      if (locationCountError) {
        errors.locationCount = locationCountError;
      }
      break;
    }

    case 'workforce': {
      const otherError = validateOptionalTextLength(
        data.workforceTypeOther,
        'Other workforce description',
        ASSESSMENT_FIELD_LIMITS.workforceTypeOther,
      );
      if (otherError) {
        errors.workforceTypeOther = otherError;
      }

      const ageError = validateOptionalTextLength(
        data.ageDistribution,
        'Age distribution',
        ASSESSMENT_FIELD_LIMITS.workforceContext,
      );
      if (ageError) {
        errors.ageDistribution = ageError;
      }

      const distError = validateOptionalTextLength(
        data.workforceDistribution,
        'Workforce distribution',
        ASSESSMENT_FIELD_LIMITS.workforceContext,
      );
      if (distError) {
        errors.workforceDistribution = distError;
      }

      const shiftError = validateOptionalTextLength(
        data.shiftCharacteristics,
        'Work shift characteristics',
        ASSESSMENT_FIELD_LIMITS.workforceContext,
      );
      if (shiftError) {
        errors.shiftCharacteristics = shiftError;
      }
      break;
    }

    case 'objectives': {
      const prioritiesError = validateOptionalTextLength(
        data.additionalPriorities,
        'Additional priorities',
        ASSESSMENT_FIELD_LIMITS.additionalPriorities,
      );
      if (prioritiesError) {
        errors.additionalPriorities = prioritiesError;
      }
      break;
    }

    case 'existing_programmes': {
      const notesError = validateOptionalTextLength(
        data.existingProgrammeNotes,
        'Existing programme details',
        ASSESSMENT_FIELD_LIMITS.existingProgrammeNotes,
      );
      if (notesError) {
        errors.existingProgrammeNotes = notesError;
      }
      break;
    }

    case 'budget_duration': {
      if (data.budgetMode !== 'undecided') {
        const minError = validateOptionalPositiveInt(
          data.budgetMinInr,
          'Minimum / approximate budget (INR)',
          ASSESSMENT_FIELD_LIMITS.maxBudgetInr,
        );
        if (minError) {
          errors.budgetMinInr = minError;
        }

        const maxError = validateOptionalPositiveInt(
          data.budgetMaxInr,
          'Maximum budget (INR)',
          ASSESSMENT_FIELD_LIMITS.maxBudgetInr,
        );
        if (maxError) {
          errors.budgetMaxInr = maxError;
        }

        if (
          !minError &&
          !maxError &&
          data.budgetMinInr.trim().length > 0 &&
          data.budgetMaxInr.trim().length > 0
        ) {
          const minNum = Number(data.budgetMinInr.trim());
          const maxNum = Number(data.budgetMaxInr.trim());
          if (maxNum < minNum) {
            errors.budgetMaxInr =
              'Maximum budget must be greater than or equal to minimum budget.';
          }
        }
      }
      break;
    }

    case 'special_requirements': {
      const specialError = validateOptionalTextLength(
        data.specialRequirements,
        'Special requirements',
        ASSESSMENT_FIELD_LIMITS.specialRequirements,
      );
      if (specialError) {
        errors.specialRequirements = specialError;
      }
      break;
    }

    case 'review': {
      return validateCompleteAssessment(data);
    }
  }

  return errors;
}

export function validateCompleteAssessment(data: AssessmentData): AssessmentErrors {
  return {
    ...validateAssessmentStep('organisation', data),
    ...validateAssessmentStep('workforce', data),
    ...validateAssessmentStep('objectives', data),
    ...validateAssessmentStep('existing_programmes', data),
    ...validateAssessmentStep('budget_duration', data),
    ...validateAssessmentStep('special_requirements', data),
  };
}

export function hasAssessmentErrors(errors: AssessmentErrors): boolean {
  return Object.values(errors).some((value) => typeof value === 'string');
}

/**
 * Toggles an existing wellness programme option while keeping mutually exclusive
 * answers ("No existing programme", "Not sure") consistent with active programmes.
 */
export function toggleExistingProgrammeSelection(
  current: readonly ExistingProgrammeId[],
  optionId: ExistingProgrammeId,
): readonly ExistingProgrammeId[] {
  if (current.includes(optionId)) {
    return current.filter((item) => item !== optionId);
  }

  if (EXCLUSIVE_EXISTING_PROGRAMME_IDS.has(optionId)) {
    return [optionId];
  }

  const withoutExclusive = current.filter(
    (item) => !EXCLUSIVE_EXISTING_PROGRAMME_IDS.has(item),
  );
  return [...withoutExclusive, optionId];
}

export function formatInrNumber(rawValue: string): string {
  const parsed = Number(rawValue.trim());
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return rawValue.trim();
  }
  return `₹${new Intl.NumberFormat('en-IN').format(parsed)}`;
}

export function formatBudgetSummary(data: AssessmentData): string {
  if (data.budgetMode === 'undecided') {
    return 'Budget not yet decided';
  }

  const unitLabel =
    data.budgetMode === 'per_employee_annual'
      ? 'per employee / year (INR)'
      : 'total programme budget (INR)';

  const hasMin = data.budgetMinInr.trim().length > 0;
  const hasMax = data.budgetMaxInr.trim().length > 0;

  if (hasMin && hasMax) {
    return `${formatInrNumber(data.budgetMinInr)} – ${formatInrNumber(data.budgetMaxInr)} ${unitLabel}`;
  }
  if (hasMin) {
    return `Approx. ${formatInrNumber(data.budgetMinInr)} ${unitLabel}`;
  }
  if (hasMax) {
    return `Up to ${formatInrNumber(data.budgetMaxInr)} ${unitLabel}`;
  }

  return `${findOptionLabel(BUDGET_MODE_OPTIONS, data.budgetMode)} — amount flexible`;
}

export function findOptionLabel<T extends string>(
  options: readonly LabeledOption<T>[],
  id: T,
): string {
  return options.find((option) => option.id === id)?.label ?? id;
}

export function getAssessmentLabels(data: AssessmentData) {
  return {
    locationScope:
      data.locationScope === 'unset'
        ? 'Not specified'
        : findOptionLabel(LOCATION_SCOPE_OPTIONS, data.locationScope),
    workforceType:
      data.workforceType === 'unset'
        ? 'Not specified'
        : data.workforceType === 'other' && sanitizeText(data.workforceTypeOther)
          ? `Other — ${sanitizeText(data.workforceTypeOther)}`
          : findOptionLabel(WORKFORCE_PROFILE_OPTIONS, data.workforceType),
    objectives: data.wellnessObjectives.map((id) =>
      findOptionLabel(WELLNESS_OBJECTIVE_OPTIONS, id),
    ),
    existingProgrammes: data.existingProgrammes.map((id) =>
      findOptionLabel(EXISTING_PROGRAMME_OPTIONS, id),
    ),
    budget: formatBudgetSummary(data),
    duration: findOptionLabel(PROGRAMME_DURATION_OPTIONS, data.programmeDuration),
  };
}

export function hasStartedAssessment(data: AssessmentData): boolean {
  return (
    data.employeeCount.trim().length > 0 ||
    data.organisationName.trim().length > 0 ||
    data.wellnessObjectives.length > 0 ||
    data.existingProgrammes.length > 0 ||
    data.workforceType !== 'unset' ||
    data.budgetMode !== 'undecided' ||
    data.programmeDuration !== 'flexible' ||
    data.specialRequirements.trim().length > 0
  );
}
