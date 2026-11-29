import {
  EXISTING_PROGRAMME_OPTIONS,
  WELLNESS_OBJECTIVE_OPTIONS,
} from '../../data/assessment';
import type {
  CoverageComparisonItem,
  CoverageStatus,
  CoverageStatusLabel,
  ExistingProgrammeContext,
} from '../../types/analysis';
import type {
  AssessmentData,
  ExistingProgrammeId,
  WellnessObjectiveId,
} from '../../types/assessment';
import { findOptionLabel } from '../assessmentValidation';
import { sanitizeText } from '../inputValidation';

interface ObjectiveCoverageMapping {
  readonly direct: readonly ExistingProgrammeId[];
  readonly indirect: readonly ExistingProgrammeId[];
}

const OBJECTIVE_COVERAGE_MAP: Record<WellnessObjectiveId, ObjectiveCoverageMapping> = {
  preventive_screening: {
    direct: ['preventive_screening'],
    indirect: ['basic_wellness', 'insurance_linked'],
  },
  general_healthcare: {
    direct: ['opd_programme', 'insurance_linked'],
    indirect: ['basic_wellness'],
  },
  opd_support: {
    direct: ['opd_programme'],
    indirect: ['insurance_linked'],
  },
  fitness_activity: {
    direct: ['fitness_programme'],
    indirect: ['basic_wellness'],
  },
  mental_wellbeing: {
    direct: ['mental_wellbeing_programme'],
    indirect: ['basic_wellness'],
  },
  nutrition: {
    direct: [],
    indirect: ['basic_wellness', 'fitness_programme', 'other'],
  },
  chronic_management: {
    direct: [],
    indirect: ['preventive_screening', 'insurance_linked', 'opd_programme', 'other'],
  },
  womens_health: {
    direct: [],
    indirect: ['preventive_screening', 'insurance_linked', 'other'],
  },
  senior_family_health: {
    direct: [],
    indirect: ['insurance_linked', 'opd_programme', 'other'],
  },
  employee_engagement: {
    direct: [],
    indirect: ['basic_wellness', 'fitness_programme', 'other'],
  },
  health_awareness: {
    direct: [],
    indirect: ['basic_wellness', 'preventive_screening', 'other'],
  },
  other: {
    direct: [],
    indirect: ['basic_wellness', 'other'],
  },
};

const COVERAGE_STATUS_LABELS: Record<CoverageStatus, CoverageStatusLabel> = {
  existing_coverage_indicated: 'Existing coverage indicated',
  reported_gap: 'Reported gap',
  coverage_not_reported: 'Coverage not reported',
  requires_clarification: 'Requires clarification',
};

export function analyseExistingProgrammeContext(
  data: AssessmentData,
): ExistingProgrammeContext {
  const reportedProgrammes = data.existingProgrammes.map((id) =>
    findOptionLabel(EXISTING_PROGRAMME_OPTIONS, id),
  );
  const notes = sanitizeText(data.existingProgrammeNotes) || null;

  if (data.existingProgrammes.length === 0) {
    return {
      reportedProgrammes,
      notes,
      claritySummary:
        'No existing wellness programmes were reported in the assessment. Absence of entries here does not confirm that benefits are unavailable internally; verify current HR and insurance benefits before finalising scope.',
    };
  }

  if (data.existingProgrammes.includes('none')) {
    return {
      reportedProgrammes,
      notes,
      claritySummary:
        'HR reported no existing wellness programme. Selected objectives therefore represent reported gaps, subject to confirming any standalone statutory or insurance perks.',
    };
  }

  if (data.existingProgrammes.includes('not_sure')) {
    return {
      reportedProgrammes,
      notes,
      claritySummary:
        'Existing wellness coverage was marked as uncertain ("Not sure"). Clarifying current benefits and insurance add-ons is recommended to avoid duplication.',
    };
  }

  return {
    reportedProgrammes,
    notes,
    claritySummary: `HR indicated ${String(reportedProgrammes.length)} existing benefit area(s): ${reportedProgrammes.join(', ')}. Coverage depth and utilisation should be clarified before replacing or expanding programmes.`,
  };
}

export function analyseProgrammeCoverage(
  data: AssessmentData,
): readonly CoverageComparisonItem[] {
  const existing = data.existingProgrammes;
  const reportedNone = existing.includes('none');
  const reportedUnsure = existing.includes('not_sure');
  const reportedAnyActive = existing.length > 0 && !reportedNone && !reportedUnsure;

  return data.wellnessObjectives.map((objectiveId) => {
    const objectiveLabel = findOptionLabel(WELLNESS_OBJECTIVE_OPTIONS, objectiveId);
    const mapping = OBJECTIVE_COVERAGE_MAP[objectiveId];

    if (reportedNone) {
      return {
        objectiveId,
        objectiveLabel,
        matchedExistingProgrammes: [],
        status: 'reported_gap',
        statusLabel: COVERAGE_STATUS_LABELS.reported_gap,
        explanation:
          'HR reported no existing wellness programme. Treated as a reported gap for this objective, pending confirmation of any informal or insurance-linked perks.',
      };
    }

    if (reportedUnsure) {
      return {
        objectiveId,
        objectiveLabel,
        matchedExistingProgrammes: ['Not sure'],
        status: 'requires_clarification',
        statusLabel: COVERAGE_STATUS_LABELS.requires_clarification,
        explanation:
          'Existing coverage was marked as "Not sure". Verify current HR and insurer benefits to confirm whether this objective is already partially addressed.',
      };
    }

    const directMatches = mapping.direct.filter((id) => existing.includes(id));
    if (directMatches.length > 0) {
      const matchedLabels = directMatches.map((id) =>
        findOptionLabel(EXISTING_PROGRAMME_OPTIONS, id),
      );
      return {
        objectiveId,
        objectiveLabel,
        matchedExistingProgrammes: matchedLabels,
        status: 'existing_coverage_indicated',
        statusLabel: COVERAGE_STATUS_LABELS.existing_coverage_indicated,
        explanation: `Existing coverage indicated via ${matchedLabels.join(', ')}. Review utilisation, eligibility, and benefit depth to decide whether to retain, complement, or refresh.`,
      };
    }

    const indirectMatches = mapping.indirect.filter((id) => existing.includes(id));
    if (indirectMatches.length > 0) {
      const matchedLabels = indirectMatches.map((id) =>
        findOptionLabel(EXISTING_PROGRAMME_OPTIONS, id),
      );
      return {
        objectiveId,
        objectiveLabel,
        matchedExistingProgrammes: matchedLabels,
        status: 'requires_clarification',
        statusLabel: COVERAGE_STATUS_LABELS.requires_clarification,
        explanation: `Broad or adjacent existing benefit reported (${matchedLabels.join(', ')}), which may or may not cover ${objectiveLabel.toLowerCase()}. Clarify exact inclusions before committing new spend.`,
      };
    }

    if (reportedAnyActive) {
      return {
        objectiveId,
        objectiveLabel,
        matchedExistingProgrammes: [],
        status: 'coverage_not_reported',
        statusLabel: COVERAGE_STATUS_LABELS.coverage_not_reported,
        explanation:
          'No matching existing programme was reported for this objective. This indicates a potential gap, though unlisted benefits should still be confirmed internally.',
      };
    }

    return {
      objectiveId,
      objectiveLabel,
      matchedExistingProgrammes: [],
      status: 'coverage_not_reported',
      statusLabel: COVERAGE_STATUS_LABELS.coverage_not_reported,
      explanation:
        'Existing programme details were not provided in the assessment. Absence here does not confirm that no coverage exists; clarify existing benefits before final scope selection.',
    };
  });
}
