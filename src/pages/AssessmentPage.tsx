import { useEffect, useRef, type SyntheticEvent } from 'react';
import { AssessmentConfirmed } from '../components/assessment/AssessmentConfirmed';
import { AssessmentProgress } from '../components/assessment/AssessmentProgress';
import { AssessmentReview } from '../components/assessment/AssessmentReview';
import { AssessmentSteps } from '../components/assessment/AssessmentSteps';
import { BrandMark } from '../components/BrandMark';
import { Card } from '../components/Card';
import { ArrowLeftIcon, ArrowRightIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import type { UseAssessmentResult } from '../hooks/useAssessment';

interface AssessmentPageProps {
  readonly appName: string;
  readonly assessment: UseAssessmentResult;
  readonly isProfileConfirmed?: boolean;
  readonly onAnalyseNeeds?: () => void;
  readonly onBackToCurator: () => void;
}

export function AssessmentPage({
  appName,
  assessment,
  isProfileConfirmed = false,
  onAnalyseNeeds,
  onBackToCurator,
}: AssessmentPageProps) {
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousViewKeyRef = useRef(
    `${assessment.currentStep.id}:${String(assessment.isConfirmed)}`,
  );

  useEffect(() => {
    const viewKey = `${assessment.currentStep.id}:${String(assessment.isConfirmed)}`;
    if (previousViewKeyRef.current !== viewKey) {
      previousViewKeyRef.current = viewKey;
      window.scrollTo({ top: 0, behavior: 'auto' });
      stepHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [assessment.currentStep.id, assessment.isConfirmed]);

  const isFirstStep = assessment.currentStepIndex === 0;
  const isReviewStep = assessment.currentStep.id === 'review';

  const handleStepFormSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (assessment.returningToReview) {
      assessment.saveAndReturnToReview();
    } else {
      assessment.goNext();
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Assessment Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackToCurator}
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back to Curator</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Corporate Wellness Assessment
            </h1>
            <StatusBadge
              label={assessment.isConfirmed ? 'Step 02 · Confirmed' : 'Step 02 · Assess'}
              tone="emerald"
            />
          </div>

          <p className="text-sm text-slate-600">
            Capture structured organisational requirements for {appName}. Your responses
            remain editable throughout this session.
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <AssessmentProgress
          currentStepIndex={assessment.currentStepIndex}
          isConfirmed={assessment.isConfirmed}
          onSelectStep={(stepId) => {
            if (assessment.isConfirmed) {
              assessment.reopenForEditing(stepId);
            } else {
              assessment.goToStep(stepId);
            }
          }}
        />
      </div>

      {/* Active Assessment Content */}
      {assessment.isConfirmed ? (
        <AssessmentConfirmed
          data={assessment.data}
          isProfileConfirmed={isProfileConfirmed}
          onAnalyseNeeds={onAnalyseNeeds}
          onEditAssessment={() => {
            assessment.reopenForEditing();
          }}
          onBackToCurator={onBackToCurator}
        />
      ) : (
        <div className="space-y-6">
          {/* Conversational Guidance Banner */}
          <Card as="section" className="space-y-6 p-5 sm:p-8">
            <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4">
              <BrandMark className="mt-0.5 h-8 w-8 shrink-0" />
              <div className="space-y-1">
                <h2
                  ref={stepHeadingRef}
                  tabIndex={-1}
                  className="text-lg font-bold tracking-tight text-slate-950 focus:outline-hidden sm:text-xl"
                >
                  {assessment.currentStep.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-700">
                  {assessment.currentStep.guidance}
                </p>
              </div>
            </div>

            {isReviewStep ? (
              <>
                <AssessmentReview
                  data={assessment.data}
                  onEditSection={assessment.editSectionFromReview}
                  onConfirm={assessment.confirmAssessment}
                />

                <div className="flex items-center justify-start border-t border-slate-200 pt-5">
                  <button
                    type="button"
                    onClick={assessment.goBack}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    <span>Back to Preferences</span>
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleStepFormSubmit} noValidate className="space-y-6">
                <AssessmentSteps
                  stepId={assessment.currentStep.id}
                  data={assessment.data}
                  errors={assessment.errors}
                  onUpdateField={assessment.updateField}
                  onToggleObjective={assessment.toggleObjective}
                  onToggleExistingProgramme={assessment.toggleExistingProgramme}
                />

                {/* Step Navigation Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                  <div>
                    {!isFirstStep || assessment.returningToReview ? (
                      <button
                        type="button"
                        onClick={assessment.goBack}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                      >
                        <ArrowLeftIcon className="h-4 w-4" />
                        <span>
                          {assessment.returningToReview ? 'Back to Review' : 'Back'}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onBackToCurator}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                      >
                        <ArrowLeftIcon className="h-4 w-4" />
                        <span>Back to Curator</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {assessment.returningToReview ? (
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
                      >
                        <span>Save &amp; Return to Review</span>
                        <ArrowRightIcon className="h-4 w-4" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
                      >
                        <span>
                          {assessment.currentStepIndex === 5
                            ? 'Review Assessment'
                            : 'Continue'}
                        </span>
                        <ArrowRightIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </form>
            )}
          </Card>

          <p className="text-center text-xs text-slate-600">
            Prototype assessment · Session-only state with no external APIs or personal
            medical data storage.
          </p>
        </div>
      )}
    </div>
  );
}
