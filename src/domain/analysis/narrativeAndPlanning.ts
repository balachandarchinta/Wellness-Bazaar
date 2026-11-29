import type {
  AnalysisLimitation,
  CoverageComparisonItem,
  ExecutiveSummary,
  ExistingProgrammeContext,
  PlanningConsideration,
  PriorityItem,
  WorkforceContextAnalysis,
} from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import { getAssessmentLabels } from '../assessmentValidation';
import { sanitizeText } from '../inputValidation';

export function generateExecutiveSummary(
  data: AssessmentData,
  workforce: WorkforceContextAnalysis,
  priorities: readonly PriorityItem[],
  coverageAnalysis: readonly CoverageComparisonItem[],
  existingContext: ExistingProgrammeContext,
): ExecutiveSummary {
  const orgName = sanitizeText(data.organisationName);
  const industry = sanitizeText(data.industry);
  const organisationLabel = orgName
    ? industry
      ? `${orgName} (${industry})`
      : orgName
    : industry
      ? `Organisation in ${industry}`
      : 'Corporate Organisation (name not specified)';

  const workforceSizeLabel = `${workforce.employeeCount.toLocaleString('en-IN')} employees · ${workforce.populationBandLabel}`;
  const labels = getAssessmentLabels(data);

  const primary = priorities.filter((item) => item.priority === 'high');
  const secondary = priorities.filter((item) => item.priority === 'moderate');
  const exploratory = priorities.filter((item) => item.priority === 'exploratory');

  const programmeDirection =
    primary.length > 0
      ? `Anchor programme design around ${primary.map((item) => item.category).join(', ')}${secondary.length > 0 ? ', with phased support for secondary objectives' : ''}.`
      : secondary.length > 0
        ? `Refine and complement existing coverage across ${secondary.map((item) => item.category).join(', ')}.`
        : 'Clarify core wellness objectives and existing benefit coverage before defining programme scope.';

  const narrativeParagraphs: string[] = [];

  // Paragraph 1: Organisation, workforce context & objectives
  const profileFragment =
    data.workforceType !== 'unset'
      ? ` with a ${labels.workforceType.toLowerCase()} profile`
      : '';
  const locationFragment =
    data.locationScope === 'multi' || Number(data.locationCount.trim()) > 1
      ? ` operating across ${data.locationCount.trim() ? `${data.locationCount.trim()} locations` : 'multiple locations'}`
      : data.locationScope === 'single'
        ? ' operating from a single location'
        : '';

  if (primary.length > 0) {
    narrativeParagraphs.push(
      `${orgName || 'The organisation'} has an HR-reported workforce of approximately ${workforce.employeeCount.toLocaleString('en-IN')} employees${profileFragment}${locationFragment}. Based on the confirmed assessment, primary focus areas are ${primary.map((item) => item.category).join(', ')}${secondary.length > 0 ? `, supported by secondary priorities in ${secondary.map((item) => item.category).join(', ')}` : ''}.`,
    );
  } else if (secondary.length > 0) {
    narrativeParagraphs.push(
      `${orgName || 'The organisation'} has an HR-reported workforce of approximately ${workforce.employeeCount.toLocaleString('en-IN')} employees${profileFragment}${locationFragment}. Selected objectives (${secondary.map((item) => item.category).join(', ')}) overlap with indicated existing programmes or broader scope and are positioned as secondary priorities to refine and strengthen.`,
    );
  } else {
    narrativeParagraphs.push(
      `${orgName || 'The organisation'} has an HR-reported workforce of approximately ${workforce.employeeCount.toLocaleString('en-IN')} employees${profileFragment}${locationFragment}. Because specific objectives or coverage details remain open (${exploratory.map((item) => item.category).join(', ')}), initial effort should focus on aligning leadership priorities before programme curation.`,
    );
  }

  // Paragraph 2: Existing coverage & uncertainties
  const gapCount = coverageAnalysis.filter(
    (item) => item.status === 'reported_gap' || item.status === 'coverage_not_reported',
  ).length;
  const clarifyCount = coverageAnalysis.filter(
    (item) => item.status === 'requires_clarification',
  ).length;
  const indicatedCount = coverageAnalysis.filter(
    (item) => item.status === 'existing_coverage_indicated',
  ).length;

  const coverageParts: string[] = [];
  if (gapCount > 0) {
    coverageParts.push(
      `${String(gapCount)} objective(s) with reported gaps or unreported coverage`,
    );
  }
  if (clarifyCount > 0) {
    coverageParts.push(
      `${String(clarifyCount)} area(s) requiring coverage clarification`,
    );
  }
  if (indicatedCount > 0) {
    coverageParts.push(
      `${String(indicatedCount)} area(s) with existing coverage indicated`,
    );
  }

  narrativeParagraphs.push(
    coverageParts.length > 0
      ? `${existingContext.claritySummary} Across the selected objectives, the analysis identifies ${coverageParts.join(', ')}.`
      : existingContext.claritySummary,
  );

  // Paragraph 3: Budget & duration framing
  narrativeParagraphs.push(
    `Programme planning should account for the captured commercial and timeline parameters: ${labels.budget} and a preferred duration of ${labels.duration}. These inputs establish practical design boundaries for future curation phases without assuming vendor pricing or clinical outcomes.`,
  );

  return {
    organisationLabel,
    workforceSizeLabel,
    programmeDirection,
    narrativeParagraphs,
  };
}

export function generatePlanningConsiderations(
  data: AssessmentData,
  workforce: WorkforceContextAnalysis,
  coverageAnalysis: readonly CoverageComparisonItem[],
  priorities: readonly PriorityItem[],
): readonly PlanningConsideration[] {
  const considerations: PlanningConsideration[] = [];
  const isMultiLocation =
    data.locationScope === 'multi' || Number(data.locationCount.trim()) > 1;
  const shifts = sanitizeText(data.shiftCharacteristics);
  const specialReq = sanitizeText(data.specialRequirements);

  if (isMultiLocation) {
    considerations.push({
      id: 'multi-location-delivery',
      title: 'Multi-location programme delivery',
      detail:
        'Plan equitable access across headquarters and regional sites by combining digital services with location-aware scheduling so smaller offices are not underserved.',
      groundedIn: data.locationCount.trim()
        ? `${data.locationCount.trim()} locations reported`
        : 'Multi-location organisation selected',
    });
  }

  if (
    data.workforceType === 'field_based' ||
    data.workforceType === 'manufacturing_operational' ||
    data.workforceType === 'mixed' ||
    shifts.length > 0
  ) {
    considerations.push({
      id: 'digital-shift-accessibility',
      title: 'Accessible delivery for varied work patterns',
      detail:
        'Ensure enrolment, reminders, and participation pathways work cleanly on mobile devices and outside standard desk hours so field, shift, or frontline staff can engage easily.',
      groundedIn: shifts
        ? `Shift pattern noted: ${shifts}`
        : `Workforce profile: ${data.workforceType.replace('_', ' ')}`,
    });
  }

  if (
    coverageAnalysis.some(
      (item) =>
        item.status === 'existing_coverage_indicated' ||
        item.status === 'requires_clarification',
    )
  ) {
    considerations.push({
      id: 'coverage-clarification',
      title: 'Existing programme overlap & clarification',
      detail:
        'Audit existing HR and insurance-linked wellness inclusions before introducing new offerings so new spend fills genuine gaps rather than duplicating current benefits.',
      groundedIn: 'Existing or potentially overlapping coverage indicated in assessment',
    });
  }

  if (data.budgetMode === 'undecided') {
    considerations.push({
      id: 'budget-guardrails',
      title: 'Establish indicative INR budget guardrails',
      detail:
        'Align with finance on an indicative per-employee or total INR envelope before entering future package comparison so scope stays realistic.',
      groundedIn: 'Budget marked as not yet decided',
    });
  } else {
    considerations.push({
      id: 'budget-phasing',
      title: 'Align scope with INR budget structure',
      detail:
        'Direct core budget toward high-priority baseline needs first, reserving optional lifestyle or secondary modules for phased expansion if utilisation warrants.',
      groundedIn: `Budget framing: ${data.budgetMode === 'per_employee_annual' ? 'Per employee / year (INR)' : 'Total programme budget (INR)'}`,
    });
  }

  if (data.programmeDuration === '3_months' || data.programmeDuration === '6_months') {
    considerations.push({
      id: 'duration-focus',
      title: 'Focused rollout for shorter duration',
      detail:
        'A shorter programme timeline benefits from concentrating on 1–2 high-clarity priorities with quick employee onboarding rather than spreading effort too thin.',
      groundedIn: `Preferred duration: ${data.programmeDuration.replace('_', ' ')}`,
    });
  } else if (data.programmeDuration === '12_months') {
    considerations.push({
      id: 'annual-cadence',
      title: 'Quarterly engagement rhythm across 12 months',
      detail:
        'Structure a 12-month programme with periodic awareness milestones and participation check-ins so employee engagement stays active beyond initial launch.',
      groundedIn: 'Preferred duration: 12 months',
    });
  }

  considerations.push({
    id: 'communication-rollout',
    title: 'Communication, privacy reassurance & adoption',
    detail:
      'Support rollout with clear leadership communication and transparent privacy messaging (confirming individual health details stay confidential) to encourage healthy participation.',
    groundedIn: `${workforce.employeeCount.toLocaleString('en-IN')} employees · ${String(priorities.length)} analysed focus area(s)`,
  });

  if (specialReq) {
    considerations.push({
      id: 'special-requirements-alignment',
      title: 'Honour stated rollout constraints & preferences',
      detail: `Carry the organisation's stated preferences ("${specialReq}") directly into future curation criteria and implementation checklists.`,
      groundedIn: 'Special requirements captured in Step 6',
    });
  }

  return considerations;
}

export function generateLimitations(
  data: AssessmentData,
  workforce: WorkforceContextAnalysis,
  coverageAnalysis: readonly CoverageComparisonItem[],
): readonly AnalysisLimitation[] {
  const limitations: AnalysisLimitation[] = [
    {
      id: 'hr-reported-scope',
      title: 'Based on HR-reported organisational inputs only',
      detail:
        'This analysis interprets organisational priorities supplied by HR—not individual employee medical records, diagnostic prevalence, or claims history. It does not measure or predict workforce clinical risk.',
    },
  ];

  if (data.budgetMode === 'undecided') {
    limitations.push({
      id: 'no-budget',
      title: 'No budget guardrails provided',
      detail:
        'Budget was left undecided, so commercial feasibility and tiering cannot yet be bounded.',
    });
  } else if (!data.budgetMinInr.trim() && !data.budgetMaxInr.trim()) {
    limitations.push({
      id: 'no-budget-amount',
      title: 'Budget mode selected without an INR amount',
      detail:
        'An indicative INR amount or range was not provided; future package narrowing will benefit from an approximate figure.',
    });
  }

  if (
    data.existingProgrammes.length === 0 ||
    data.existingProgrammes.includes('not_sure')
  ) {
    limitations.push({
      id: 'existing-coverage-unverified',
      title: 'Existing programme coverage is incomplete or uncertain',
      detail:
        'Absence of a reported programme in this assessment does not prove the organisation lacks that benefit. Verify existing insurance riders and HR perks before finalising gaps.',
    });
  } else if (coverageAnalysis.some((item) => item.status === 'requires_clarification')) {
    limitations.push({
      id: 'coverage-depth-unverified',
      title: 'Exact inclusions and utilisation cannot be verified',
      detail:
        'Reported existing programmes (such as broad basic wellness or insurance-linked benefits) require internal policy verification to confirm exact coverage and uptake.',
    });
  }

  if (workforce.missingAttributes.length > 0) {
    limitations.push({
      id: 'missing-workforce-context',
      title: 'Optional workforce context not fully specified',
      detail: `Not provided in assessment: ${workforce.missingAttributes.join('; ')}. Delivery planning may need refinement once these details are confirmed.`,
    });
  }

  if (data.wellnessObjectives.length === 0) {
    limitations.push({
      id: 'no-objectives-selected',
      title: 'No specific wellness objectives selected',
      detail:
        'Selecting specific focus areas in Step 3 will produce sharper primary and secondary priorities.',
    });
  } else if (data.wellnessObjectives.length > 1) {
    limitations.push({
      id: 'unranked-objectives',
      title: 'Objectives were not explicitly ranked by HR',
      detail:
        'Phase 3 captures multi-select objectives without manual ranking. Priority tiers above reflect transparent rule-based interpretation of reported gaps and workforce context and should be validated by HR.',
    });
  }

  return limitations;
}
