import type {
  AssessmentData,
  AssessmentStepDefinition,
  BudgetMode,
  ExistingProgrammeId,
  LabeledOption,
  LocationScope,
  ProgrammeDuration,
  WellnessObjectiveId,
  WorkforceProfileType,
} from '../types/assessment';

export const ASSESSMENT_STEPS: readonly AssessmentStepDefinition[] = [
  {
    id: 'organisation',
    stepNumber: 1,
    shortLabel: 'Organisation',
    title: 'Tell us about your organisation',
    guidance:
      'Start with a quick organisational snapshot. Only employee count is required—an approximate number is completely fine.',
  },
  {
    id: 'workforce',
    stepNumber: 2,
    shortLabel: 'Workforce',
    title: 'Describe your workforce profile',
    guidance:
      'Share high-level day-to-day work patterns so future programme options reflect how your people work. Every field here is optional.',
  },
  {
    id: 'objectives',
    stepNumber: 3,
    shortLabel: 'Wellness Goals',
    title: 'Select your wellness objectives',
    guidance:
      'Choose any combination of focus areas that matter to your organisation right now. You do not need to select everything.',
  },
  {
    id: 'existing_programmes',
    stepNumber: 4,
    shortLabel: 'Existing Benefits',
    title: 'Current wellness programmes',
    guidance:
      'Let us know what is already in place so upcoming analysis can spotlight gaps without duplicating existing benefits.',
  },
  {
    id: 'budget_duration',
    stepNumber: 5,
    shortLabel: 'Budget & Duration',
    title: 'Budget guardrails and programme duration',
    guidance:
      'Share indicative budget preferences in INR and your preferred timeline. Leave budget undecided if you are still exploring.',
  },
  {
    id: 'special_requirements',
    stepNumber: 6,
    shortLabel: 'Preferences',
    title: 'Special requirements or expectations',
    guidance:
      'Add any rollout preferences, regional considerations, or expectations we should carry into your assessment summary.',
  },
  {
    id: 'review',
    stepNumber: 7,
    shortLabel: 'Review',
    title: 'Review and confirm your assessment',
    guidance:
      'Check each section below. You can jump back to edit any detail without losing your responses before confirming.',
  },
];

export const EMPLOYEE_COUNT_PRESETS: readonly string[] = [
  '50',
  '150',
  '500',
  '1000',
  '2500',
];

export const LOCATION_SCOPE_OPTIONS: readonly LabeledOption<LocationScope>[] = [
  { id: 'unset', label: 'Prefer not to specify' },
  { id: 'single', label: 'Single location' },
  { id: 'multi', label: 'Multi-location organisation' },
];

export const WORKFORCE_PROFILE_OPTIONS: readonly LabeledOption<WorkforceProfileType>[] = [
  {
    id: 'desk_based',
    label: 'Predominantly desk-based',
    description: 'Office, corporate, or remote knowledge workers',
  },
  {
    id: 'field_based',
    label: 'Field-based workforce',
    description: 'Sales, service, delivery, or client-site teams',
  },
  {
    id: 'manufacturing_operational',
    label: 'Manufacturing or operational workforce',
    description: 'Plant, warehouse, logistics, or frontline operations',
  },
  {
    id: 'mixed',
    label: 'Mixed workforce',
    description: 'Combination of desk, hybrid, field, or operational roles',
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Describe your workforce pattern in your own words',
  },
];

export const WELLNESS_OBJECTIVE_OPTIONS: readonly LabeledOption<WellnessObjectiveId>[] = [
  { id: 'preventive_screening', label: 'Preventive health screening' },
  { id: 'general_healthcare', label: 'General healthcare access' },
  { id: 'opd_support', label: 'OPD support' },
  { id: 'fitness_activity', label: 'Fitness and physical activity' },
  { id: 'mental_wellbeing', label: 'Mental wellbeing' },
  { id: 'nutrition', label: 'Nutrition' },
  {
    id: 'chronic_management',
    label: 'Chronic disease prevention and management',
  },
  { id: 'womens_health', label: "Women's health" },
  { id: 'senior_family_health', label: 'Senior / family health' },
  { id: 'employee_engagement', label: 'Employee engagement' },
  { id: 'health_awareness', label: 'Health awareness' },
  { id: 'other', label: 'Other' },
];

export const EXISTING_PROGRAMME_OPTIONS: readonly LabeledOption<ExistingProgrammeId>[] = [
  { id: 'none', label: 'No existing programme' },
  { id: 'basic_wellness', label: 'Basic wellness programme' },
  { id: 'insurance_linked', label: 'Health insurance-linked wellness benefits' },
  { id: 'opd_programme', label: 'OPD programme' },
  { id: 'fitness_programme', label: 'Fitness programme' },
  { id: 'mental_wellbeing_programme', label: 'Mental wellbeing programme' },
  { id: 'preventive_screening', label: 'Preventive screening' },
  { id: 'other', label: 'Other' },
  { id: 'not_sure', label: 'Not sure' },
];

export const BUDGET_MODE_OPTIONS: readonly LabeledOption<BudgetMode>[] = [
  {
    id: 'per_employee_annual',
    label: 'Budget per employee per year (INR)',
    description: 'Indicative annual allocation per employee in ₹',
  },
  {
    id: 'total_programme',
    label: 'Total programme budget (INR)',
    description: 'Overall corporate wellness spend envelope in ₹',
  },
  {
    id: 'undecided',
    label: 'Budget not yet decided',
    description: 'Explore options first without committing a figure',
  },
];

export const PROGRAMME_DURATION_OPTIONS: readonly LabeledOption<ProgrammeDuration>[] = [
  { id: '3_months', label: '3 months' },
  { id: '6_months', label: '6 months' },
  { id: '9_months', label: '9 months' },
  { id: '12_months', label: '12 months' },
  { id: 'flexible', label: 'Flexible / undecided' },
];

export const INITIAL_ASSESSMENT_DATA: AssessmentData = {
  organisationName: '',
  industry: '',
  employeeCount: '',
  locationScope: 'unset',
  locationCount: '',

  workforceType: 'unset',
  workforceTypeOther: '',
  ageDistribution: '',
  workforceDistribution: '',
  shiftCharacteristics: '',

  wellnessObjectives: [],
  additionalPriorities: '',

  existingProgrammes: [],
  existingProgrammeNotes: '',

  budgetMode: 'undecided',
  budgetMinInr: '',
  budgetMaxInr: '',

  programmeDuration: 'flexible',

  specialRequirements: '',
};
