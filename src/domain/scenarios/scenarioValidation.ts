import type {
  ScenarioBudgetMode,
  ScenarioId,
  ScenarioInputsMap,
  ScenarioValidationErrors,
} from '../../types/scenario';
import { ASSESSMENT_FIELD_LIMITS } from '../assessmentValidation';
import { sanitizeText, validatePositiveInteger } from '../inputValidation';

export const SCENARIO_FIELD_LIMITS = {
  organisationLabel: 120,
  workforceDistribution: 180,
  workforceSegments: 200,
  existingProgrammeDescription: 400,
  maxEmployeeCount: ASSESSMENT_FIELD_LIMITS.maxEmployeeCount,
  maxLocationCount: ASSESSMENT_FIELD_LIMITS.maxLocationCount,
  maxBudgetInr: ASSESSMENT_FIELD_LIMITS.maxBudgetInr,
} as const;

function validateCommonFields(
  input: {
    readonly organisationLabel: string;
    readonly employeeCount: string;
    readonly budgetMode: ScenarioBudgetMode;
    readonly budgetAmountInr: string;
  },
  errors: ScenarioValidationErrors,
): void {
  if (
    sanitizeText(input.organisationLabel).length > SCENARIO_FIELD_LIMITS.organisationLabel
  ) {
    errors.organisationLabel = `Organisation label must be at most ${String(SCENARIO_FIELD_LIMITS.organisationLabel)} characters.`;
  }

  const employeeValidation = validatePositiveInteger(input.employeeCount, {
    label: 'Employee count',
    min: 1,
    max: SCENARIO_FIELD_LIMITS.maxEmployeeCount,
  });
  if (!employeeValidation.ok) {
    errors.employeeCount =
      input.employeeCount.trim().length === 0
        ? 'Employee count is required to run scenario calculations.'
        : employeeValidation.error;
  }

  if (input.budgetMode !== 'undecided' && input.budgetAmountInr.trim().length > 0) {
    const budgetValidation = validatePositiveInteger(input.budgetAmountInr, {
      label: 'Budget amount (INR)',
      min: 1,
      max: SCENARIO_FIELD_LIMITS.maxBudgetInr,
    });
    if (!budgetValidation.ok) {
      errors.budgetAmountInr = budgetValidation.error;
    }
  }
}

function validateOptionalLocations(
  rawLocationCount: string,
  errors: ScenarioValidationErrors,
): void {
  if (rawLocationCount.trim().length === 0) {
    return;
  }
  const result = validatePositiveInteger(rawLocationCount, {
    label: 'Location count',
    min: 1,
    max: SCENARIO_FIELD_LIMITS.maxLocationCount,
  });
  if (!result.ok) {
    errors.locationCount = result.error;
  }
}

export function validateScenarioInput<T extends ScenarioId>(
  scenarioId: T,
  input: ScenarioInputsMap[T],
): ScenarioValidationErrors {
  const errors: ScenarioValidationErrors = {};
  validateCommonFields(input, errors);

  switch (scenarioId) {
    case 'budget_led': {
      const typed = input as ScenarioInputsMap['budget_led'];
      validateOptionalLocations(typed.locationCount, errors);
      if (
        sanitizeText(typed.workforceDistribution).length >
        SCENARIO_FIELD_LIMITS.workforceDistribution
      ) {
        errors.workforceDistribution = `Workforce distribution must be at most ${String(SCENARIO_FIELD_LIMITS.workforceDistribution)} characters.`;
      }
      break;
    }

    case 'existing_programme': {
      const typed = input as ScenarioInputsMap['existing_programme'];
      if (
        sanitizeText(typed.workforceDistribution).length >
        SCENARIO_FIELD_LIMITS.workforceDistribution
      ) {
        errors.workforceDistribution = `Workforce distribution must be at most ${String(SCENARIO_FIELD_LIMITS.workforceDistribution)} characters.`;
      }
      if (
        sanitizeText(typed.existingProgrammeDescription).length >
        SCENARIO_FIELD_LIMITS.existingProgrammeDescription
      ) {
        errors.existingProgrammeDescription = `Existing programme description must be at most ${String(SCENARIO_FIELD_LIMITS.existingProgrammeDescription)} characters.`;
      }
      break;
    }

    case 'opd_led': {
      // All OPD flags, family coverage, and settlement mode are constrained union types.
      break;
    }

    case 'preventive_health': {
      const typed = input as ScenarioInputsMap['preventive_health'];
      validateOptionalLocations(typed.locationCount, errors);
      if (
        sanitizeText(typed.workforceDistribution).length >
        SCENARIO_FIELD_LIMITS.workforceDistribution
      ) {
        errors.workforceDistribution = `Workforce distribution must be at most ${String(SCENARIO_FIELD_LIMITS.workforceDistribution)} characters.`;
      }
      if (
        sanitizeText(typed.workforceSegments).length >
        SCENARIO_FIELD_LIMITS.workforceSegments
      ) {
        errors.workforceSegments = `Workforce segments must be at most ${String(SCENARIO_FIELD_LIMITS.workforceSegments)} characters.`;
      }
      break;
    }
  }

  return errors;
}

export function hasScenarioErrors(errors: ScenarioValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
