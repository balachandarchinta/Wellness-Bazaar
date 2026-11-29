export type CatalogueCategoryId =
  | 'primary_care'
  | 'diagnostics'
  | 'opd_services'
  | 'mental_wellness'
  | 'nutrition_lifestyle'
  | 'fitness'
  | 'digital_wellness'
  | 'chronic_care'
  | 'preventive_workplace';

export type CatalogueDeliveryMode =
  'digital' | 'in_clinic' | 'onsite' | 'home_collection' | 'hybrid';

export type CatalogueServiceType =
  | 'consultation'
  | 'screening_package'
  | 'allowance_benefit'
  | 'coaching_programme'
  | 'membership'
  | 'digital_platform'
  | 'condition_programme'
  | 'workplace_event';

export type FamilyApplicability =
  'employee_only' | 'employee_and_dependents' | 'optional_family_addon';

export type LocationApplicability =
  'pan_india_digital' | 'metro_and_tier1' | 'multi_city_network' | 'client_premises';

export type CatalogueServiceStatus = 'active' | 'inactive';

export interface CatalogueCategoryDefinition {
  readonly id: CatalogueCategoryId;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly subcategories: readonly string[];
}

export interface IndicativePriceInfo {
  readonly rangeLabel: string;
  readonly billingBasis: string;
  readonly note: string;
}

export interface CatalogueService {
  readonly id: string;
  readonly name: string;
  readonly categoryId: CatalogueCategoryId;
  readonly subcategory: string;
  readonly shortDescription: string;
  readonly detailedDescription: string;
  readonly serviceType: CatalogueServiceType;
  readonly deliveryModes: readonly CatalogueDeliveryMode[];
  readonly targetAudience: string;
  readonly eligibility: string;
  readonly coverageDetails: string;
  readonly usageFrequency: string;
  readonly includedComponents: readonly string[];
  readonly optionalComponents?: readonly string[];
  readonly exclusionsOrLimitations: readonly string[];
  readonly familyApplicability: FamilyApplicability;
  readonly locationApplicability: LocationApplicability;
  readonly indicativePrice?: IndicativePriceInfo;
  readonly tags: readonly string[];
  readonly status: CatalogueServiceStatus;
  readonly isIllustrative: true;
  readonly dataDisclaimer?: string;
}

export interface CatalogueFilterState {
  readonly searchQuery: string;
  readonly categoryId: CatalogueCategoryId | 'all';
  readonly deliveryMode: CatalogueDeliveryMode | 'all';
  readonly serviceType: CatalogueServiceType | 'all';
  readonly familyApplicability: FamilyApplicability | 'all';
  readonly locationApplicability: LocationApplicability | 'all';
  readonly includeInactive?: boolean;
}

export interface CatalogueSummaryMetrics {
  readonly totalActiveServices: number;
  readonly filteredServicesCount: number;
  readonly categoriesWithServicesCount: number;
  readonly totalCategoriesCount: number;
  readonly serviceTypesCount: number;
  readonly familyEligibleCount: number;
  readonly categoryCounts: Readonly<Record<string, number>>;
}

export interface CatalogueContextSnapshot {
  readonly organisationLabel: string;
  readonly workforceSizeLabel: string;
  readonly budgetLabel: string;
  readonly durationLabel: string;
  readonly existingProgrammesSummary: string;
  readonly objectives: readonly string[];
  readonly primaryPriorities: readonly string[];
  readonly secondaryPriorities: readonly string[];
}

export interface CatalogueValidationIssue {
  readonly serviceId?: string;
  readonly field: string;
  readonly message: string;
}
