import type {
  ScenarioId,
  ScenarioInputsMap,
  ScenarioProcessingResult,
} from '../../types/scenario';
import {
  processBudgetLedScenario,
  processExistingProgrammeScenario,
  processOpdLedScenario,
  processPreventiveHealthScenario,
} from './scenarioCalculations';
import { hasScenarioErrors, validateScenarioInput } from './scenarioValidation';

/**
 * Pure, deterministic Phase 5 Scenario Processing orchestrator.
 * Validates scenario inputs and delegates to the scenario-specific processor
 * without mutating Phase 3 assessment or Phase 4 analysis state.
 */
export function processScenario<T extends ScenarioId>(
  scenarioId: T,
  input: ScenarioInputsMap[T],
): ScenarioProcessingResult {
  const errors = validateScenarioInput(scenarioId, input);
  if (hasScenarioErrors(errors)) {
    return { ok: false, errors };
  }

  switch (scenarioId) {
    case 'budget_led':
      return {
        ok: true,
        output: processBudgetLedScenario(input as ScenarioInputsMap['budget_led']),
      };
    case 'existing_programme':
      return {
        ok: true,
        output: processExistingProgrammeScenario(
          input as ScenarioInputsMap['existing_programme'],
        ),
      };
    case 'opd_led':
      return {
        ok: true,
        output: processOpdLedScenario(input as ScenarioInputsMap['opd_led']),
      };
    case 'preventive_health':
      return {
        ok: true,
        output: processPreventiveHealthScenario(
          input as ScenarioInputsMap['preventive_health'],
        ),
      };
  }
}
