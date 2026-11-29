import { useCallback, useState } from 'react';
import { ASSESSMENT_STEPS, INITIAL_ASSESSMENT_DATA } from '../data/assessment';
import {
  hasAssessmentErrors,
  hasStartedAssessment,
  toggleExistingProgrammeSelection,
  validateAssessmentStep,
  validateCompleteAssessment,
} from '../domain/assessmentValidation';
import type {
  AssessmentData,
  AssessmentErrors,
  AssessmentStepDefinition,
  AssessmentStepId,
  ExistingProgrammeId,
  WellnessObjectiveId,
} from '../types/assessment';

const REVIEW_STEP_INDEX = ASSESSMENT_STEPS.length - 1;

export interface UseAssessmentResult {
  readonly data: AssessmentData;
  readonly currentStepIndex: number;
  readonly currentStep: AssessmentStepDefinition;
  readonly isConfirmed: boolean;
  readonly returningToReview: boolean;
  readonly errors: AssessmentErrors;
  readonly hasProgress: boolean;
  readonly updateField: <K extends keyof AssessmentData>(
    field: K,
    value: AssessmentData[K],
  ) => void;
  readonly toggleObjective: (objectiveId: WellnessObjectiveId) => void;
  readonly toggleExistingProgramme: (programmeId: ExistingProgrammeId) => void;
  readonly goNext: () => boolean;
  readonly goBack: () => void;
  readonly goToStep: (stepId: AssessmentStepId) => boolean;
  readonly editSectionFromReview: (stepId: AssessmentStepId) => void;
  readonly saveAndReturnToReview: () => boolean;
  readonly confirmAssessment: () => boolean;
  readonly reopenForEditing: (stepId?: AssessmentStepId) => void;
}

export function useAssessment(): UseAssessmentResult {
  const [data, setData] = useState<AssessmentData>(INITIAL_ASSESSMENT_DATA);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [returningToReview, setReturningToReview] = useState(false);
  const [errors, setErrors] = useState<AssessmentErrors>({});

  const currentStep = ASSESSMENT_STEPS[currentStepIndex] ?? ASSESSMENT_STEPS[0];
  if (!currentStep) {
    throw new Error('Assessment steps configuration must not be empty.');
  }

  const updateField = useCallback(
    <K extends keyof AssessmentData>(field: K, value: AssessmentData[K]) => {
      setData((prev) => {
        const next = { ...prev, [field]: value };
        if (field === 'budgetMode' && value === 'undecided') {
          return { ...next, budgetMinInr: '', budgetMaxInr: '' };
        }
        return next;
      });
      setErrors((prev) => {
        if (!(field in prev)) {
          return prev;
        }
        const { [field]: _removed, ...rest } = prev;
        return rest;
      });
    },
    [],
  );

  const toggleObjective = useCallback((objectiveId: WellnessObjectiveId) => {
    setData((prev) => {
      const exists = prev.wellnessObjectives.includes(objectiveId);
      const nextObjectives = exists
        ? prev.wellnessObjectives.filter((id) => id !== objectiveId)
        : [...prev.wellnessObjectives, objectiveId];
      return { ...prev, wellnessObjectives: nextObjectives };
    });
  }, []);

  const toggleExistingProgramme = useCallback((programmeId: ExistingProgrammeId) => {
    setData((prev) => ({
      ...prev,
      existingProgrammes: toggleExistingProgrammeSelection(
        prev.existingProgrammes,
        programmeId,
      ),
    }));
  }, []);

  const validateCurrentStep = useCallback((): boolean => {
    const stepErrors = validateAssessmentStep(currentStep.id, data);
    setErrors(stepErrors);
    return !hasAssessmentErrors(stepErrors);
  }, [currentStep.id, data]);

  const goNext = useCallback((): boolean => {
    if (!validateCurrentStep()) {
      return false;
    }

    if (returningToReview) {
      setCurrentStepIndex(REVIEW_STEP_INDEX);
      setReturningToReview(false);
      return true;
    }

    if (currentStepIndex < ASSESSMENT_STEPS.length - 1) {
      setCurrentStepIndex((prev) => prev + 1);
    }
    return true;
  }, [currentStepIndex, returningToReview, validateCurrentStep]);

  const goBack = useCallback(() => {
    setErrors({});
    if (returningToReview) {
      setCurrentStepIndex(REVIEW_STEP_INDEX);
      setReturningToReview(false);
      return;
    }

    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, [returningToReview]);

  const goToStep = useCallback(
    (stepId: AssessmentStepId): boolean => {
      const targetIndex = ASSESSMENT_STEPS.findIndex((step) => step.id === stepId);
      if (targetIndex < 0) {
        return false;
      }

      // Validate current step only when advancing forward
      if (targetIndex > currentStepIndex && !validateCurrentStep()) {
        return false;
      }

      setErrors({});
      setReturningToReview(false);
      setCurrentStepIndex(targetIndex);
      return true;
    },
    [currentStepIndex, validateCurrentStep],
  );

  const editSectionFromReview = useCallback((stepId: AssessmentStepId) => {
    const targetIndex = ASSESSMENT_STEPS.findIndex((step) => step.id === stepId);
    if (targetIndex < 0) {
      return;
    }
    setIsConfirmed(false);
    setErrors({});
    setReturningToReview(true);
    setCurrentStepIndex(targetIndex);
  }, []);

  const saveAndReturnToReview = useCallback((): boolean => {
    if (!validateCurrentStep()) {
      return false;
    }
    setCurrentStepIndex(REVIEW_STEP_INDEX);
    setReturningToReview(false);
    return true;
  }, [validateCurrentStep]);

  const confirmAssessment = useCallback((): boolean => {
    const allErrors = validateCompleteAssessment(data);
    if (hasAssessmentErrors(allErrors)) {
      setErrors(allErrors);
      // Jump to the first step that contains an error so the user can fix it directly
      const firstInvalidIndex = ASSESSMENT_STEPS.findIndex((step) =>
        hasAssessmentErrors(validateAssessmentStep(step.id, data)),
      );
      if (firstInvalidIndex >= 0 && firstInvalidIndex < REVIEW_STEP_INDEX) {
        setCurrentStepIndex(firstInvalidIndex);
      }
      return false;
    }

    setErrors({});
    setReturningToReview(false);
    setIsConfirmed(true);
    return true;
  }, [data]);

  const reopenForEditing = useCallback((stepId?: AssessmentStepId) => {
    setIsConfirmed(false);
    setErrors({});
    if (stepId) {
      const targetIndex = ASSESSMENT_STEPS.findIndex((step) => step.id === stepId);
      if (targetIndex >= 0) {
        setCurrentStepIndex(targetIndex);
        setReturningToReview(true);
        return;
      }
    }
    setReturningToReview(false);
    setCurrentStepIndex(REVIEW_STEP_INDEX);
  }, []);

  return {
    data,
    currentStepIndex,
    currentStep,
    isConfirmed,
    returningToReview,
    errors,
    hasProgress: hasStartedAssessment(data) || isConfirmed,
    updateField,
    toggleObjective,
    toggleExistingProgramme,
    goNext,
    goBack,
    goToStep,
    editSectionFromReview,
    saveAndReturnToReview,
    confirmAssessment,
    reopenForEditing,
  };
}
