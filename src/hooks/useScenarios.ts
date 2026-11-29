import { useCallback, useState } from 'react';
import {
  buildScenarioInputsFromAssessment,
  SAMPLE_SCENARIO_INPUTS,
} from '../data/scenarios';
import { processScenario } from '../domain/scenarios/processScenario';
import type { AssessmentData } from '../types/assessment';
import type {
  ScenarioId,
  ScenarioInputsMap,
  ScenarioOutput,
  ScenarioValidationErrors,
} from '../types/scenario';

export type ScenarioDataSource = 'sample' | 'assessment' | 'customised';

export interface UseScenariosResult {
  readonly activeScenarioId: ScenarioId;
  readonly inputsByScenario: ScenarioInputsMap;
  readonly sourceByScenario: Record<ScenarioId, ScenarioDataSource>;
  readonly errorsByScenario: Record<ScenarioId, ScenarioValidationErrors>;
  readonly outputsByScenario: Record<ScenarioId, ScenarioOutput | null>;
  readonly selectScenario: (scenarioId: ScenarioId) => void;
  readonly updateActiveInput: <T extends ScenarioId>(
    scenarioId: T,
    updater: (prev: ScenarioInputsMap[T]) => ScenarioInputsMap[T],
  ) => void;
  readonly recalculateActiveScenario: () => boolean;
  readonly loadSampleDataset: (scenarioId?: ScenarioId) => void;
  readonly seedFromAssessment: (
    assessment: AssessmentData,
    scenarioId?: ScenarioId,
  ) => void;
  readonly resetScenario: (scenarioId?: ScenarioId) => void;
}

function buildInitialOutputs(
  inputs: ScenarioInputsMap,
): Record<ScenarioId, ScenarioOutput | null> {
  const budgetRes = processScenario('budget_led', inputs.budget_led);
  const existingRes = processScenario('existing_programme', inputs.existing_programme);
  const opdRes = processScenario('opd_led', inputs.opd_led);
  const preventiveRes = processScenario('preventive_health', inputs.preventive_health);

  return {
    budget_led: budgetRes.ok ? budgetRes.output : null,
    existing_programme: existingRes.ok ? existingRes.output : null,
    opd_led: opdRes.ok ? opdRes.output : null,
    preventive_health: preventiveRes.ok ? preventiveRes.output : null,
  };
}

export function useScenarios(): UseScenariosResult {
  const [activeScenarioId, setActiveScenarioId] = useState<ScenarioId>('budget_led');
  const [inputsByScenario, setInputsByScenario] =
    useState<ScenarioInputsMap>(SAMPLE_SCENARIO_INPUTS);
  const [sourceByScenario, setSourceByScenario] = useState<
    Record<ScenarioId, ScenarioDataSource>
  >({
    budget_led: 'sample',
    existing_programme: 'sample',
    opd_led: 'sample',
    preventive_health: 'sample',
  });
  const [errorsByScenario, setErrorsByScenario] = useState<
    Record<ScenarioId, ScenarioValidationErrors>
  >({
    budget_led: {},
    existing_programme: {},
    opd_led: {},
    preventive_health: {},
  });
  const [outputsByScenario, setOutputsByScenario] = useState<
    Record<ScenarioId, ScenarioOutput | null>
  >(() => buildInitialOutputs(SAMPLE_SCENARIO_INPUTS));

  const selectScenario = useCallback((scenarioId: ScenarioId) => {
    setActiveScenarioId(scenarioId);
  }, []);

  const updateActiveInput = useCallback(
    <T extends ScenarioId>(
      scenarioId: T,
      updater: (prev: ScenarioInputsMap[T]) => ScenarioInputsMap[T],
    ) => {
      setInputsByScenario((prev) => ({
        ...prev,
        [scenarioId]: updater(prev[scenarioId]),
      }));
      setSourceByScenario((prev) => ({
        ...prev,
        [scenarioId]: 'customised',
      }));
      setErrorsByScenario((prev) => ({
        ...prev,
        [scenarioId]: {},
      }));
    },
    [],
  );

  const recalculateActiveScenario = useCallback((): boolean => {
    const result = processScenario(activeScenarioId, inputsByScenario[activeScenarioId]);
    if (!result.ok) {
      setErrorsByScenario((prev) => ({
        ...prev,
        [activeScenarioId]: result.errors,
      }));
      return false;
    }

    setErrorsByScenario((prev) => ({
      ...prev,
      [activeScenarioId]: {},
    }));
    setOutputsByScenario((prev) => ({
      ...prev,
      [activeScenarioId]: result.output,
    }));
    return true;
  }, [activeScenarioId, inputsByScenario]);

  const loadSampleDataset = useCallback(
    (targetId?: ScenarioId) => {
      const id = targetId ?? activeScenarioId;
      const sampleInput = SAMPLE_SCENARIO_INPUTS[id];
      const result = processScenario(id, sampleInput);

      setInputsByScenario((prev) => ({
        ...prev,
        [id]: sampleInput,
      }));
      setSourceByScenario((prev) => ({
        ...prev,
        [id]: 'sample',
      }));
      setErrorsByScenario((prev) => ({
        ...prev,
        [id]: {},
      }));
      setOutputsByScenario((prev) => ({
        ...prev,
        [id]: result.ok ? result.output : null,
      }));
    },
    [activeScenarioId],
  );

  const seedFromAssessment = useCallback(
    (assessment: AssessmentData, targetId?: ScenarioId) => {
      const id = targetId ?? activeScenarioId;
      const seededAll = buildScenarioInputsFromAssessment(assessment);
      const seededInput = seededAll[id];
      const result = processScenario(id, seededInput);

      setInputsByScenario((prev) => ({
        ...prev,
        [id]: seededInput,
      }));
      setSourceByScenario((prev) => ({
        ...prev,
        [id]: 'assessment',
      }));
      setErrorsByScenario((prev) => ({
        ...prev,
        [id]: result.ok ? {} : result.errors,
      }));
      setOutputsByScenario((prev) => ({
        ...prev,
        [id]: result.ok ? result.output : null,
      }));
    },
    [activeScenarioId],
  );

  const resetScenario = useCallback(
    (targetId?: ScenarioId) => {
      loadSampleDataset(targetId);
    },
    [loadSampleDataset],
  );

  return {
    activeScenarioId,
    inputsByScenario,
    sourceByScenario,
    errorsByScenario,
    outputsByScenario,
    selectScenario,
    updateActiveInput,
    recalculateActiveScenario,
    loadSampleDataset,
    seedFromAssessment,
    resetScenario,
  };
}
