import { useEffect, useRef } from 'react';
import { AnalysisSections } from '../components/analysis/AnalysisSections';
import { JourneyProgress } from '../components/analysis/JourneyProgress';
import {
  AnalysisConfirmedView,
  NeedsProfileConfirmCard,
} from '../components/analysis/NeedsProfileConfirmation';
import { ArrowLeftIcon, EditIcon } from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import type { WellnessNeedsProfile } from '../types/analysis';

interface AnalysisPageProps {
  readonly appName: string;
  readonly profile: WellnessNeedsProfile;
  readonly isProfileConfirmed: boolean;
  readonly onConfirmProfile: () => void;
  readonly onReopenAnalysis: () => void;
  readonly onExploreScenarios?: () => void;
  readonly onExploreCatalogue?: () => void;
  readonly onBackToAssessment: () => void;
  readonly onEditAssessment: () => void;
}

export function AnalysisPage({
  appName,
  profile,
  isProfileConfirmed,
  onConfirmProfile,
  onReopenAnalysis,
  onExploreScenarios,
  onExploreCatalogue,
  onBackToAssessment,
  onEditAssessment,
}: AnalysisPageProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousConfirmedRef = useRef(isProfileConfirmed);

  useEffect(() => {
    if (previousConfirmedRef.current !== isProfileConfirmed) {
      previousConfirmedRef.current = isProfileConfirmed;
      window.scrollTo({ top: 0, behavior: 'auto' });
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [isProfileConfirmed]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={onBackToAssessment}
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back to Assessment</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1
              ref={headingRef}
              tabIndex={-1}
              className="text-2xl font-bold tracking-tight text-slate-950 focus:outline-hidden sm:text-3xl"
            >
              Wellness Needs Analysis
            </h1>
            <StatusBadge
              label={
                isProfileConfirmed ? 'Step 03 · Profile Confirmed' : 'Step 03 · Analyse'
              }
              tone="emerald"
            />
          </div>

          <p className="text-sm text-slate-600">
            Deterministic, explainable interpretation of your confirmed {appName}{' '}
            assessment.
          </p>
        </div>

        <button
          type="button"
          onClick={onEditAssessment}
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:self-center sm:text-sm"
        >
          <EditIcon className="h-4 w-4" />
          <span>Edit Assessment</span>
        </button>
      </div>

      {/* Journey Progress */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:p-5">
        <JourneyProgress isProfileConfirmed={isProfileConfirmed} />
      </div>

      {isProfileConfirmed ? (
        <AnalysisConfirmedView
          profile={profile}
          onExploreScenarios={onExploreScenarios}
          onExploreCatalogue={onExploreCatalogue}
          onReturnToAnalysis={onReopenAnalysis}
          onEditAssessment={onEditAssessment}
        />
      ) : (
        <div className="space-y-8">
          <AnalysisSections profile={profile} />
          <NeedsProfileConfirmCard
            profile={profile}
            onEditAssessment={onEditAssessment}
            onConfirmProfile={onConfirmProfile}
          />
          <p className="text-center text-xs text-slate-600">
            Deterministic prototype analysis · Derived in-session from your confirmed
            assessment with no external APIs or clinical risk scoring.
          </p>
        </div>
      )}
    </div>
  );
}
