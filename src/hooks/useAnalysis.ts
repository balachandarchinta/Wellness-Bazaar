import { useCallback, useMemo, useState } from 'react';
import { analyseWellnessNeeds } from '../domain/analysis/analyseWellnessNeeds';
import type { WellnessNeedsProfile } from '../types/analysis';
import type { AssessmentData } from '../types/assessment';

export interface UseAnalysisResult {
  readonly profile: WellnessNeedsProfile | null;
  readonly isProfileConfirmed: boolean;
  readonly confirmProfile: () => void;
  readonly reopenAnalysis: () => void;
}

/**
 * Derives the Wellness Needs Analysis directly from the confirmed Phase 3 assessment.
 * Tracks confirmation against the exact assessment data reference so any subsequent
 * assessment edit automatically requires re-review before confirmation.
 */
export function useAnalysis(
  assessmentData: AssessmentData,
  isAssessmentConfirmed: boolean,
): UseAnalysisResult {
  const [confirmedForData, setConfirmedForData] = useState<AssessmentData | null>(null);

  const profile = useMemo(() => {
    if (!isAssessmentConfirmed) {
      return null;
    }
    return analyseWellnessNeeds(assessmentData);
  }, [assessmentData, isAssessmentConfirmed]);

  const isProfileConfirmed = isAssessmentConfirmed && confirmedForData === assessmentData;

  const confirmProfile = useCallback(() => {
    if (!isAssessmentConfirmed) {
      return;
    }
    setConfirmedForData(assessmentData);
  }, [assessmentData, isAssessmentConfirmed]);

  const reopenAnalysis = useCallback(() => {
    setConfirmedForData(null);
  }, []);

  return {
    profile,
    isProfileConfirmed,
    confirmProfile,
    reopenAnalysis,
  };
}
