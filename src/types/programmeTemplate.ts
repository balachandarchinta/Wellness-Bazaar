import type {
  CatalogueDeliveryMode,
  CatalogueService,
  FamilyApplicability,
  LocationApplicability,
} from './catalogue';

export type TemplateCategoryId =
  | 'preventive_health'
  | 'everyday_wellness'
  | 'mental_wellness'
  | 'opd_access'
  | 'fitness_lifestyle'
  | 'chronic_care_support';

export type ProgrammeType = 'foundational' | 'comprehensive' | 'focused' | 'modular';

export type ProgrammeDurationMonths = 3 | 6 | 9 | 12;

export type ComponentInclusionTier = 'core' | 'optional';

export type ScheduleCadence =
  'continuous' | 'monthly' | 'quarterly' | 'one_time' | 'event_based' | 'custom';

export type TemplateStatus = 'active' | 'inactive';

export interface TemplateCategoryDefinition {
  readonly id: TemplateCategoryId;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
}

export interface TemplateMilestone {
  readonly id: string;
  readonly month: number;
  readonly title: string;
  readonly description: string;
}

export interface TemplateComponent {
  readonly id: string;
  readonly catalogueServiceId: string;
  readonly componentRole: string;
  readonly inclusionTier: ComponentInclusionTier;
  readonly componentDescription: string;
  readonly quantityOrFrequency?: string;
  readonly startMonth: number;
  readonly endMonth: number;
  readonly cadence: ScheduleCadence;
  readonly cadenceDetail?: string;
  readonly dependsOnComponentIds?: readonly string[];
  readonly inclusionRule?: string;
  readonly applicableAudience: string;
  readonly configurableParameters?: readonly string[];
}

export interface ProgrammeTemplate {
  readonly id: string;
  readonly name: string;
  readonly categoryId: TemplateCategoryId;
  readonly programmeType: ProgrammeType;
  readonly shortDescription: string;
  readonly detailedDescription: string;
  readonly objectives: readonly string[];
  readonly tags: readonly string[];
  readonly isIllustrative: true;
  readonly status: TemplateStatus;
  readonly defaultDurationMonths: ProgrammeDurationMonths;
  readonly supportedDurations: readonly ProgrammeDurationMonths[];
  readonly targetWorkforce: string;
  readonly applicableWorkforceSegments: readonly string[];
  readonly familyApplicability: FamilyApplicability;
  readonly deliveryModes: readonly CatalogueDeliveryMode[];
  readonly locationApplicability: LocationApplicability;
  readonly eligibilitySummary: string;
  readonly components: readonly TemplateComponent[];
  readonly milestones: readonly TemplateMilestone[];
  readonly limitations: readonly string[];
  readonly dataDisclaimer?: string;
}

export interface TemplateValidationIssue {
  readonly templateId?: string;
  readonly componentId?: string;
  readonly field: string;
  readonly message: string;
}

export interface ResolvedTemplateComponent {
  readonly component: TemplateComponent;
  readonly service: CatalogueService | null;
  readonly isMissingReference: boolean;
}

export interface ResolvedProgrammeTemplate {
  readonly template: ProgrammeTemplate;
  readonly resolvedComponents: readonly ResolvedTemplateComponent[];
  readonly coreComponents: readonly ResolvedTemplateComponent[];
  readonly optionalComponents: readonly ResolvedTemplateComponent[];
  readonly uniqueCatalogueServiceCount: number;
  readonly missingReferenceIds: readonly string[];
  readonly validationIssues: readonly TemplateValidationIssue[];
}

export interface TemplateFilterState {
  readonly searchQuery: string;
  readonly categoryId: TemplateCategoryId | 'all';
  readonly durationMonths: ProgrammeDurationMonths | 'all';
  readonly deliveryMode: CatalogueDeliveryMode | 'all';
  readonly includeInactive?: boolean;
}

export interface TemplateSummaryMetrics {
  readonly totalActiveTemplates: number;
  readonly filteredTemplatesCount: number;
  readonly categoriesWithTemplatesCount: number;
  readonly totalCategoriesCount: number;
  readonly totalUniqueCatalogueServicesReferenced: number;
  readonly supportedDurations: readonly ProgrammeDurationMonths[];
  readonly categoryCounts: Readonly<Record<string, number>>;
}
