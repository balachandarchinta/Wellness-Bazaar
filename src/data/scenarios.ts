import type { AssessmentData, LabeledOption } from '../types/assessment';
import type {
  BudgetLedScenarioInput,
  ExistingProgrammeScenarioInput,
  FamilyCoverageMode,
  OpdLedScenarioInput,
  OpdRequirementFlags,
  OpdSettlementPreference,
  PreventiveDeliveryPreference,
  PreventiveHealthScenarioInput,
  PreventiveScreeningObjectiveId,
  ScenarioBudgetMode,
  ScenarioInputsMap,
  ScenarioMetadata,
} from '../types/scenario';

export const SCENARIO_BUDGET_MODE_OPTIONS: readonly LabeledOption<ScenarioBudgetMode>[] =
  [
    { id: 'per_employee_annual', label: 'Budget per employee / year (INR)' },
    { id: 'total_programme', label: 'Total programme budget (INR)' },
    { id: 'undecided', label: 'Budget not yet decided' },
  ];

export const FAMILY_COVERAGE_OPTIONS: readonly LabeledOption<FamilyCoverageMode>[] = [
  { id: 'employee_only', label: 'Employee only (1.0x baseline)' },
  {
    id: 'employee_and_spouse',
    label: 'Employee + spouse (indicative 1.6x–2.0x reach)',
  },
  {
    id: 'employee_and_family',
    label: 'Employee + immediate family (indicative 2.5x–3.5x reach)',
  },
  { id: 'undecided', label: 'Family coverage not yet decided' },
];

export const OPD_SETTLEMENT_OPTIONS: readonly LabeledOption<OpdSettlementPreference>[] = [
  { id: 'cashless_wallet', label: 'Cashless wellness wallet' },
  { id: 'reimbursement', label: 'Receipt-based reimbursement' },
  { id: 'hybrid', label: 'Hybrid (cashless network + reimbursement)' },
  { id: 'undecided', label: 'Preference not yet decided' },
];

export const OPD_REQUIREMENT_OPTIONS: readonly {
  readonly key: keyof OpdRequirementFlags;
  readonly label: string;
}[] = [
  { key: 'consultations', label: 'Doctor consultations (primary / virtual)' },
  { key: 'diagnostics', label: 'Outpatient diagnostics & lab tests' },
  { key: 'pharmacy', label: 'Prescribed pharmacy support' },
  { key: 'dental', label: 'Dental care' },
  { key: 'vision', label: 'Vision & optical care' },
  { key: 'physiotherapy', label: 'Physiotherapy & rehab support' },
];

export const PREVENTIVE_SCREENING_OPTIONS: readonly LabeledOption<PreventiveScreeningObjectiveId>[] =
  [
    { id: 'baseline_annual_checkup', label: 'Baseline annual health check-up' },
    { id: 'metabolic_lifestyle_panel', label: 'Metabolic & lifestyle wellness panel' },
    { id: 'womens_preventive_care', label: "Women's preventive health screening" },
    { id: 'cardiac_age_40_plus', label: 'Age-tiered preventive screening (e.g. 40+)' },
    { id: 'eye_dental_screening', label: 'Preventive vision & dental check' },
    { id: 'ergonomic_posture_review', label: 'Ergonomic & musculoskeletal review' },
  ];

export const PREVENTIVE_DELIVERY_OPTIONS: readonly LabeledOption<PreventiveDeliveryPreference>[] =
  [
    { id: 'home_collection', label: 'Home sample collection' },
    { id: 'diagnostic_centres', label: 'Nearby diagnostic centre visits' },
    { id: 'onsite_camps', label: 'On-site office health camps' },
    { id: 'hybrid', label: 'Hybrid (home collection + centre / on-site)' },
  ];

export const SCENARIO_DEFINITIONS: readonly ScenarioMetadata[] = [
  {
    id: 'budget_led',
    code: 'Scenario A',
    title: 'Budget-led Corporate Wellness',
    shortTitle: 'Budget-led',
    purpose:
      'Explore how corporate wellness programme design and scoping are bounded by the organisation’s indicative INR budget and duration.',
    dataset: {
      worksheetName: 'Budget_Led_Sample',
      filename: 'wellness-bazaar-scenario-a-budget-led.csv',
      syntheticDisclaimer:
        'Synthetic sample workbook for Meridian Tech India (fictitious organisation, aggregate inputs only).',
      columns: [
        'Location Hub',
        'Workforce Segment',
        'Approx. Employees',
        'Primary Focus',
        'Indicative INR / Employee / Year',
        'Target Duration',
      ],
      rows: [
        {
          'Location Hub': 'Bengaluru HQ',
          'Workforce Segment': 'Hybrid engineering & corporate',
          'Approx. Employees': '220',
          'Primary Focus': 'Preventive health screening',
          'Indicative INR / Employee / Year': '3000',
          'Target Duration': '12 months',
        },
        {
          'Location Hub': 'Pune Office',
          'Workforce Segment': 'Hybrid product & operations',
          'Approx. Employees': '110',
          'Primary Focus': 'Mental wellbeing',
          'Indicative INR / Employee / Year': '3000',
          'Target Duration': '12 months',
        },
        {
          'Location Hub': 'Hyderabad Office',
          'Workforce Segment': 'Customer support & delivery',
          'Approx. Employees': '70',
          'Primary Focus': 'OPD support',
          'Indicative INR / Employee / Year': '3000',
          'Target Duration': '12 months',
        },
      ],
    },
  },
  {
    id: 'existing_programme',
    code: 'Scenario B',
    title: 'Existing Wellness Programme',
    shortTitle: 'Existing Programme',
    purpose:
      'Explore potential complementarities, overlapping benefit areas, and clarification points in an existing corporate wellness setup.',
    dataset: {
      worksheetName: 'Existing_Programme_Sample',
      filename: 'wellness-bazaar-scenario-b-existing-programme.csv',
      syntheticDisclaimer:
        'Synthetic sample workbook for Kaveri Manufacturing Group (fictitious organisation, no employee-level records).',
      columns: [
        'Current Benefit Area',
        'Reported Status',
        'Covered Sites',
        'Observed HR Feedback',
        'Desired Objective',
      ],
      rows: [
        {
          'Current Benefit Area': 'Health insurance-linked wellness benefits',
          'Reported Status': 'Active (policy rider)',
          'Covered Sites': 'All 4 sites',
          'Observed HR Feedback': 'Exact wellness inclusions unclear to HR',
          'Desired Objective': 'Preventive health screening',
        },
        {
          'Current Benefit Area': 'Fitness programme',
          'Reported Status': 'Active (HQ only)',
          'Covered Sites': 'Corporate HQ',
          'Observed HR Feedback': 'Plant staff cannot easily use city gyms',
          'Desired Objective': 'Fitness and physical activity',
        },
        {
          'Current Benefit Area': 'Mental wellbeing & OPD',
          'Reported Status': 'Not reported in current plan',
          'Covered Sites': 'Unverified',
          'Observed HR Feedback': 'Employees requested routine care support',
          'Desired Objective': 'OPD support & mental wellbeing',
        },
      ],
    },
  },
  {
    id: 'opd_led',
    code: 'Scenario C',
    title: 'OPD-led Corporate Wellness',
    shortTitle: 'OPD-led',
    purpose:
      'Explore outpatient (OPD) benefit structures across consultations, diagnostics, pharmacy, dental, vision, physiotherapy, and family reach.',
    dataset: {
      worksheetName: 'OPD_Led_Sample',
      filename: 'wellness-bazaar-scenario-c-opd-led.csv',
      syntheticDisclaimer:
        'Synthetic sample workbook for Vayu Retail & Logistics (fictitious organisation, zero claims or clinical data).',
      columns: [
        'OPD Benefit Component',
        'Requested Inclusion',
        'Family Scope Assumption',
        'Settlement Model',
        'Planning Note',
      ],
      rows: [
        {
          'OPD Benefit Component': 'Doctor consultations',
          'Requested Inclusion': 'Included',
          'Family Scope Assumption': 'Employee + immediate family',
          'Settlement Model': 'Hybrid (wallet + reimbursement)',
          'Planning Note': 'High everyday access value for distributed staff',
        },
        {
          'OPD Benefit Component': 'Diagnostics & pharmacy',
          'Requested Inclusion': 'Included',
          'Family Scope Assumption': 'Employee + immediate family',
          'Settlement Model': 'Hybrid (wallet + reimbursement)',
          'Planning Note': 'Requires clear cap definitions to manage budget',
        },
        {
          'OPD Benefit Component': 'Dental & vision',
          'Requested Inclusion': 'Included (optional tier)',
          'Family Scope Assumption': 'Employee + immediate family',
          'Settlement Model': 'Receipt-based reimbursement',
          'Planning Note': 'Confirm sub-limits vs core consultation budget',
        },
      ],
    },
  },
  {
    id: 'preventive_health',
    code: 'Scenario D',
    title: 'Preventive Health Programme',
    shortTitle: 'Preventive Health',
    purpose:
      'Explore structured corporate preventive health screening requirements, multi-site delivery formats, and workforce scheduling constraints.',
    dataset: {
      worksheetName: 'Preventive_Health_Sample',
      filename: 'wellness-bazaar-scenario-d-preventive-health.csv',
      syntheticDisclaimer:
        'Synthetic sample workbook for Narmada Financial Services (fictitious aggregate workforce segments only).',
      columns: [
        'Workforce Segment',
        'Locations',
        'Approx. Headcount',
        'Delivery Preference',
        'Screening Focus',
      ],
      rows: [
        {
          'Workforce Segment': 'Metro branch & HQ teams',
          Locations: 'Mumbai, Delhi NCR, Bengaluru',
          'Approx. Headcount': '420',
          'Delivery Preference': 'On-site camps + home collection',
          'Screening Focus': 'Baseline annual check-up & metabolic panel',
        },
        {
          'Workforce Segment': 'Regional advisory & field staff',
          Locations: '12 regional cities',
          'Approx. Headcount': '180',
          'Delivery Preference': 'Home collection + nearby diagnostic centres',
          'Screening Focus': 'Baseline annual check-up & women’s preventive care',
        },
      ],
    },
  },
];

export const SAMPLE_SCENARIO_INPUTS: ScenarioInputsMap = {
  budget_led: {
    organisationLabel: 'Meridian Tech India (Synthetic Sample)',
    employeeCount: '400',
    budgetMode: 'per_employee_annual',
    budgetAmountInr: '3000',
    programmeDuration: '12_months',
    wellnessObjectives: ['preventive_screening', 'mental_wellbeing', 'opd_support'],
    locationCount: '3',
    workforceDistribution: 'Hybrid across Bengaluru, Pune, and Hyderabad',
  },
  existing_programme: {
    organisationLabel: 'Kaveri Manufacturing Group (Synthetic Sample)',
    employeeCount: '650',
    existingProgrammes: ['insurance_linked', 'fitness_programme'],
    wellnessObjectives: [
      'preventive_screening',
      'opd_support',
      'fitness_activity',
      'mental_wellbeing',
    ],
    budgetMode: 'total_programme',
    budgetAmountInr: '1800000',
    programmeDuration: '12_months',
    workforceDistribution: '1 corporate HQ and 3 regional plant sites',
    existingProgrammeDescription:
      'Current insurer rider includes unclear wellness perks; gym tie-up is mainly used at HQ with low plant participation.',
  },
  opd_led: {
    organisationLabel: 'Vayu Retail & Logistics (Synthetic Sample)',
    employeeCount: '500',
    budgetMode: 'per_employee_annual',
    budgetAmountInr: '4500',
    programmeDuration: '12_months',
    opdRequirements: {
      consultations: true,
      diagnostics: true,
      pharmacy: true,
      dental: true,
      vision: false,
      physiotherapy: false,
    },
    familyCoverage: 'employee_and_family',
    settlementPreference: 'hybrid',
  },
  preventive_health: {
    organisationLabel: 'Narmada Financial Services (Synthetic Sample)',
    employeeCount: '600',
    screeningObjectives: [
      'baseline_annual_checkup',
      'metabolic_lifestyle_panel',
      'womens_preventive_care',
    ],
    programmeDuration: '12_months',
    workforceDistribution: '3 metro hubs and 12 regional branch cities',
    locationCount: '15',
    budgetMode: 'per_employee_annual',
    budgetAmountInr: '2200',
    deliveryPreference: 'hybrid',
    workforceSegments: 'Metro office & hybrid staff; regional field advisors',
  },
};

export function buildScenarioInputsFromAssessment(
  assessment: AssessmentData,
): ScenarioInputsMap {
  const orgLabel = assessment.organisationName.trim() || 'Confirmed Assessment Profile';
  const employeeCount = assessment.employeeCount.trim() || '250';
  const budgetAmountInr =
    assessment.budgetMinInr.trim() || assessment.budgetMaxInr.trim();
  const budgetMode: ScenarioBudgetMode = assessment.budgetMode;
  const duration = assessment.programmeDuration;
  const distribution = assessment.workforceDistribution.trim();
  const locationCount = assessment.locationCount.trim();

  const budgetLed: BudgetLedScenarioInput = {
    organisationLabel: orgLabel,
    employeeCount,
    budgetMode,
    budgetAmountInr,
    programmeDuration: duration,
    wellnessObjectives:
      assessment.wellnessObjectives.length > 0
        ? [...assessment.wellnessObjectives]
        : ['preventive_screening'],
    locationCount,
    workforceDistribution: distribution,
  };

  const existingProgramme: ExistingProgrammeScenarioInput = {
    organisationLabel: orgLabel,
    employeeCount,
    existingProgrammes: [...assessment.existingProgrammes],
    wellnessObjectives: [...assessment.wellnessObjectives],
    budgetMode,
    budgetAmountInr,
    programmeDuration: duration,
    workforceDistribution: distribution,
    existingProgrammeDescription: assessment.existingProgrammeNotes.trim(),
  };

  const opdLed: OpdLedScenarioInput = {
    organisationLabel: orgLabel,
    employeeCount,
    budgetMode,
    budgetAmountInr,
    programmeDuration: duration,
    opdRequirements: {
      consultations: true,
      diagnostics:
        assessment.wellnessObjectives.includes('opd_support') ||
        assessment.wellnessObjectives.includes('preventive_screening'),
      pharmacy: assessment.wellnessObjectives.includes('opd_support'),
      dental: false,
      vision: false,
      physiotherapy: assessment.wellnessObjectives.includes('fitness_activity'),
    },
    familyCoverage: assessment.wellnessObjectives.includes('senior_family_health')
      ? 'employee_and_family'
      : 'employee_only',
    settlementPreference: 'undecided',
  };

  const screeningObjectives: PreventiveScreeningObjectiveId[] = [
    'baseline_annual_checkup',
  ];
  if (
    assessment.wellnessObjectives.includes('chronic_management') ||
    assessment.wellnessObjectives.includes('nutrition')
  ) {
    screeningObjectives.push('metabolic_lifestyle_panel');
  }
  if (assessment.wellnessObjectives.includes('womens_health')) {
    screeningObjectives.push('womens_preventive_care');
  }

  const preventiveHealth: PreventiveHealthScenarioInput = {
    organisationLabel: orgLabel,
    employeeCount,
    screeningObjectives,
    programmeDuration: duration,
    workforceDistribution: distribution,
    locationCount,
    budgetMode,
    budgetAmountInr,
    deliveryPreference:
      assessment.locationScope === 'multi' || Number(locationCount) > 1
        ? 'hybrid'
        : 'onsite_camps',
    workforceSegments: assessment.ageDistribution.trim(),
  };

  return {
    budget_led: budgetLed,
    existing_programme: existingProgramme,
    opd_led: opdLed,
    preventive_health: preventiveHealth,
  };
}
