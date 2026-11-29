import type {
  ConstraintAnalysisItem,
  PopulationBand,
  WorkforceContextAnalysis,
  WorkforceContextItem,
} from '../../types/analysis';
import type { AssessmentData } from '../../types/assessment';
import { getAssessmentLabels } from '../assessmentValidation';
import { sanitizeText } from '../inputValidation';

function classifyPopulationBand(employeeCount: number): {
  band: PopulationBand;
  label: string;
  implication: string;
} {
  if (employeeCount < 100) {
    return {
      band: 'small',
      label: 'Small workforce (< 100 employees)',
      implication:
        'Compact team sizes typically benefit from simple, high-participation initiatives with low administrative overhead.',
    };
  }
  if (employeeCount < 500) {
    return {
      band: 'mid_sized',
      label: 'Mid-sized workforce (100–499 employees)',
      implication:
        'Mid-sized organisations often balance a shared core wellness baseline with a small set of flexible participation choices.',
    };
  }
  if (employeeCount < 2000) {
    return {
      band: 'large',
      label: 'Large workforce (500–1,999 employees)',
      implication:
        'Larger workforces require clear communication channels, consistent onboarding, and scalable delivery across teams.',
    };
  }
  return {
    band: 'enterprise',
    label: 'Enterprise workforce (2,000+ employees)',
    implication:
      'Enterprise scale typically calls for structured rollout governance, accessible self-service booking, and phased implementation.',
  };
}

function getWorkforceTypeImplication(data: AssessmentData): string {
  switch (data.workforceType) {
    case 'desk_based':
      return 'Desk-based teams typically engage well with digital access, convenient booking, and flexible workday participation.';
    case 'field_based':
      return 'Field-based staff benefit from mobile-friendly access, flexible scheduling outside office locations, and simple self-service flows.';
    case 'manufacturing_operational':
      return 'Operational and plant teams often require shift-compatible scheduling, on-site coordination, and accessible communication beyond email.';
    case 'mixed':
      return 'Mixed workforces require inclusive delivery formats so desk, hybrid, and frontline or field staff can participate equitably.';
    case 'other':
      return 'Custom workforce patterns should guide delivery channels and scheduling so all employee groups have practical access.';
    case 'unset':
      return '';
  }
}

export function analyseWorkforceContext(data: AssessmentData): WorkforceContextAnalysis {
  const parsedCount = Number(data.employeeCount.trim());
  const employeeCount =
    Number.isInteger(parsedCount) && parsedCount > 0 ? parsedCount : 0;
  const bandInfo = classifyPopulationBand(employeeCount);
  const labels = getAssessmentLabels(data);

  const providedAttributes: WorkforceContextItem[] = [
    {
      id: 'employee_count',
      label: 'Employee population',
      value:
        employeeCount > 0
          ? `${employeeCount.toLocaleString('en-IN')} employees (${bandInfo.label})`
          : 'Not provided',
      implication: bandInfo.implication,
    },
  ];
  const missingAttributes: string[] = [];

  if (data.workforceType !== 'unset') {
    providedAttributes.push({
      id: 'workforce_type',
      label: 'Workforce profile',
      value: labels.workforceType,
      implication: getWorkforceTypeImplication(data),
    });
  } else {
    missingAttributes.push('Primary workforce profile (e.g. desk-based, field, mixed)');
  }

  if (data.locationScope !== 'unset' || data.locationCount.trim().length > 0) {
    const locationParts: string[] = [];
    if (data.locationScope !== 'unset') {
      locationParts.push(labels.locationScope);
    }
    if (data.locationCount.trim().length > 0) {
      locationParts.push(`${data.locationCount.trim()} location(s)`);
    }
    const isMulti =
      data.locationScope === 'multi' || Number(data.locationCount.trim()) > 1;
    providedAttributes.push({
      id: 'locations',
      label: 'Location footprint',
      value: locationParts.join(' · '),
      implication: isMulti
        ? 'Multi-location presence calls for equitable delivery across hubs—combining digital access with location-aware scheduling.'
        : 'Single-location footprint simplifies on-site awareness, launch events, and local coordination.',
    });
  } else {
    missingAttributes.push('Location footprint and number of locations');
  }

  const distribution = sanitizeText(data.workforceDistribution);
  if (distribution) {
    providedAttributes.push({
      id: 'distribution',
      label: 'Workforce distribution',
      value: distribution,
      implication:
        'Distribution context helps ensure programme channels reach both central offices and distributed or remote staff.',
    });
  } else {
    missingAttributes.push('Workforce distribution (e.g. remote, hybrid, regional hubs)');
  }

  const shifts = sanitizeText(data.shiftCharacteristics);
  if (shifts) {
    providedAttributes.push({
      id: 'shifts',
      label: 'Work shift characteristics',
      value: shifts,
      implication:
        'Shift patterns should shape service availability windows and asynchronous access so non-daytime staff are not excluded.',
    });
  } else {
    missingAttributes.push('Work shift characteristics');
  }

  const ageMix = sanitizeText(data.ageDistribution);
  if (ageMix) {
    providedAttributes.push({
      id: 'age_mix',
      label: 'General age mix (HR-reported)',
      value: ageMix,
      implication:
        'Captured purely as general organisational context for communication tone and benefit breadth—not used to infer medical risk.',
    });
  }

  return {
    employeeCount,
    populationBand: bandInfo.band,
    populationBandLabel: bandInfo.label,
    providedAttributes,
    missingAttributes,
  };
}

export function analyseConstraints(
  data: AssessmentData,
  workforce: WorkforceContextAnalysis,
): readonly ConstraintAnalysisItem[] {
  const labels = getAssessmentLabels(data);
  const constraints: ConstraintAnalysisItem[] = [];

  // 1. Budget
  let budgetImplication: string;
  if (data.budgetMode === 'undecided') {
    budgetImplication =
      'Budget is undecided; focus first on ranking core priorities and reviewing existing benefit overlap before narrowing commercial tiers in later phases.';
  } else if (data.budgetMode === 'per_employee_annual') {
    budgetImplication =
      data.budgetMinInr.trim() || data.budgetMaxInr.trim()
        ? 'Per-employee annual framing in INR supports transparent scoping across core universal benefits versus optional add-ons without locking in vendor pricing yet.'
        : 'Per-employee annual mode selected without a numeric range; defining an indicative INR band later will help narrow programme options.';
  } else {
    budgetImplication =
      data.budgetMinInr.trim() || data.budgetMaxInr.trim()
        ? 'Total programme budget framing in INR requires balancing breadth of objectives against headcount so core priorities receive sufficient allocation.'
        : 'Total programme budget mode selected without a numeric range; clarifying an overall INR ceiling later will guide package scope.';
  }

  constraints.push({
    id: 'budget',
    dimension: 'Budget (INR)',
    capturedValue: labels.budget,
    designImplication: budgetImplication,
  });

  // 2. Duration
  let durationImplication: string;
  switch (data.programmeDuration) {
    case '3_months':
      durationImplication =
        'A 3-month window favours a focused pilot covering 1–2 immediate priorities with simple onboarding rather than a wide multi-pillar rollout.';
      break;
    case '6_months':
      durationImplication =
        'A 6-month horizon supports launching core priorities with mid-cycle engagement checkpoints to evaluate employee participation.';
      break;
    case '9_months':
      durationImplication =
        'A 9-month cadence accommodates a core wellness baseline plus structured quarterly engagement initiatives.';
      break;
    case '12_months':
      durationImplication =
        'A 12-month annual cycle aligns well with HR benefits renewals and allows phased rollout across primary and secondary priorities.';
      break;
    case 'flexible':
      durationImplication =
        'Flexible duration allows choosing between a focused starting pilot and a year-round annual programme once core priorities are confirmed.';
      break;
  }

  constraints.push({
    id: 'duration',
    dimension: 'Programme duration',
    capturedValue: labels.duration,
    designImplication: durationImplication,
  });

  // 3. Workforce size & locations
  const locationParts: string[] = [];
  if (data.locationScope !== 'unset') {
    locationParts.push(labels.locationScope);
  }
  if (data.locationCount.trim()) {
    locationParts.push(`${data.locationCount.trim()} location(s)`);
  }
  const locationSummary =
    locationParts.length > 0
      ? locationParts.join(' · ')
      : 'Location footprint not specified';
  const isMultiLocation =
    data.locationScope === 'multi' || Number(data.locationCount.trim()) > 1;

  constraints.push({
    id: 'scale_locations',
    dimension: 'Workforce scale & locations',
    capturedValue: `${workforce.employeeCount.toLocaleString('en-IN')} employees · ${locationSummary}`,
    designImplication: isMultiLocation
      ? 'Multi-location scale requires consistent digital access and distributed delivery planning so employees outside headquarters receive equal access.'
      : 'Programme administration should match workforce scale, keeping enrolment and communication straightforward for HR.',
  });

  // 4. Workforce profile
  if (data.workforceType !== 'unset') {
    constraints.push({
      id: 'workforce_profile',
      dimension: 'Workforce operating model',
      capturedValue: labels.workforceType,
      designImplication: getWorkforceTypeImplication(data),
    });
  }

  // 5. Special requirements
  const specialReq = sanitizeText(data.specialRequirements);
  if (specialReq) {
    constraints.push({
      id: 'special_requirements',
      dimension: 'Special requirements',
      capturedValue: specialReq,
      designImplication:
        'Explicit organisational preferences and rollout constraints should be carried forward as filtering criteria during future programme curation.',
    });
  }

  return constraints;
}
