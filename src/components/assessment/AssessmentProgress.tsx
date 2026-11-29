import { ASSESSMENT_STEPS } from '../../data/assessment';
import type { AssessmentStepId } from '../../types/assessment';
import { cn } from '../../utils/classNames';
import { CheckIcon } from '../Icons';

interface AssessmentProgressProps {
  readonly currentStepIndex: number;
  readonly isConfirmed: boolean;
  readonly onSelectStep: (stepId: AssessmentStepId) => void;
}

export function AssessmentProgress({
  currentStepIndex,
  isConfirmed,
  onSelectStep,
}: AssessmentProgressProps) {
  const totalSteps = ASSESSMENT_STEPS.length;
  const activeStepNumber = isConfirmed ? totalSteps : currentStepIndex + 1;
  const progressPercent = Math.round((activeStepNumber / totalSteps) * 100);
  const activeStep = ASSESSMENT_STEPS[currentStepIndex] ?? ASSESSMENT_STEPS[0];

  return (
    <nav aria-label="Assessment progress" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700">
        <span>
          {isConfirmed
            ? `Assessment completed (${String(totalSteps)} of ${String(totalSteps)} steps)`
            : `Step ${String(activeStepNumber)} of ${String(totalSteps)} · ${activeStep?.shortLabel ?? ''}`}
        </span>
        <span className="text-emerald-800">{String(progressPercent)}%</span>
      </div>

      <div
        role="progressbar"
        aria-label="Assessment completion progress"
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={activeStepNumber}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full bg-emerald-700 transition-all duration-200"
          style={{ width: `${String(progressPercent)}%` }}
        />
      </div>

      <ol className="flex flex-wrap gap-1.5 sm:gap-2">
        {ASSESSMENT_STEPS.map((step, index) => {
          const isCurrent = !isConfirmed && index === currentStepIndex;
          const isCompleted = isConfirmed || index < currentStepIndex;

          return (
            <li key={step.id}>
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => {
                  onSelectStep(step.id);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                  isCurrent
                    ? 'border-emerald-700 bg-emerald-800 text-white shadow-2xs'
                    : isCompleted
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950 hover:border-emerald-300 hover:bg-emerald-100'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50',
                )}
              >
                {isCompleted ? (
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <span
                    className={cn(
                      'font-semibold',
                      isCurrent ? 'text-emerald-100' : 'text-slate-500',
                    )}
                  >
                    {String(step.stepNumber)}
                  </span>
                )}
                <span>{step.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
