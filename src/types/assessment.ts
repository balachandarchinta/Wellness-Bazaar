export type AssessmentStepId =
  | 'organisation'
  | 'workforce'
  | 'objectives'
  | 'existing_programmes'
  | 'budget_duration'
  | 'special_requirements'
  | 'review';

export type LocationScope = 'unset' | 'single' | 'multi';

export type WorkforceProfileType =
  | 'unset'
  | 'desk_based'
  | 'field_based'
  | 'manufacturing_operational'
  | 'mixed'
  | 'other';

export type WellnessObjectiveId =
  | 'preventive_screening'
  | 'general_healthcare'
  | 'opd_support'
  | 'fitness_activity'
  | 'mental_wellbeing'
  | 'nutrition'
  | 'chronic_management'
  | 'womens_health'
  | 'senior_family_health'
  | 'employee_engagement'
  | 'health_awareness'
  | 'other';

export type ExistingProgrammeId =
  | 'none'
  | 'basic_wellness'
  | 'insurance_linked'
  | 'opd_programme'
  | 'fitness_programme'
  | 'mental_wellbeing_programme'
  | 'preventive_screening'
  | 'other'
  | 'not_sure';

export type BudgetMode = 'undecided' | 'per_employee_annual' | 'total_programme';

export type ProgrammeDuration =
  'flexible' | '3_months' | '6_months' | '9_months' | '12_months';

export interface AssessmentData {
  // A. Organisation
  readonly organisationName: string;
  readonly industry: string;
  readonly employeeCount: string;
  readonly locationScope: LocationScope;
  readonly locationCount: string;

  // B. Workforce profile
  readonly workforceType: WorkforceProfileType;
  readonly workforceTypeOther: string;
  readonly ageDistribution: string;
  readonly workforceDistribution: string;
  readonly shiftCharacteristics: string;

  // C. Wellness objectives
  readonly wellnessObjectives: readonly WellnessObjectiveId[];
  readonly additionalPriorities: string;

  // D. Existing wellness programmes
  readonly existingProgrammes: readonly ExistingProgrammeId[];
  readonly existingProgrammeNotes: string;

  // E. Budget (INR)
  readonly budgetMode: BudgetMode;
  readonly budgetMinInr: string;
  readonly budgetMaxInr: string;

  // F. Programme duration
  readonly programmeDuration: ProgrammeDuration;

  // G. Special requirements
  readonly specialRequirements: string;
}

export type AssessmentFieldKey = keyof AssessmentData;

export type AssessmentErrors = Partial<Record<AssessmentFieldKey, string>>;

export interface AssessmentStepDefinition {
  readonly id: AssessmentStepId;
  readonly stepNumber: number;
  readonly shortLabel: string;
  readonly title: string;
  readonly guidance: string;
}

export interface LabeledOption<T extends string> {
  readonly id: T;
  readonly label: string;
  readonly description?: string;
}
