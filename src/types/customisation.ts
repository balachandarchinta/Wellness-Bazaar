import type { CatalogueDeliveryMode } from './catalogue';
import type { ProgrammeDurationMonths, ScheduleCadence } from './programmeTemplate';

export type CustomisedServiceSource =
  'template_core' | 'template_optional' | 'catalogue_addon';

export interface CustomisedServiceConfig {
  readonly serviceId: string;
  readonly source: CustomisedServiceSource;
  readonly isMandatory: boolean;
  readonly mandatoryReason?: string;
  readonly componentRole: string;
  readonly deliveryMode: CatalogueDeliveryMode;
  readonly cadence: ScheduleCadence;
  readonly participationPercent: number;
  readonly quantity: number;
}

export interface CustomisedPackageState {
  readonly baseTemplateId: string;
  readonly contextFingerprint: string;
  readonly durationMonths: ProgrammeDurationMonths;
  readonly eligibleEmployeeCount: number;
  readonly services: readonly CustomisedServiceConfig[];
}

export type CustomisationChangeKind =
  | 'added_service'
  | 'removed_optional'
  | 'duration_changed'
  | 'headcount_changed'
  | 'coverage_changed'
  | 'quantity_changed'
  | 'cadence_changed'
  | 'delivery_changed';

export interface CustomisationChangeItem {
  readonly id: string;
  readonly kind: CustomisationChangeKind;
  readonly label: string;
  readonly originalValue: string;
  readonly customisedValue: string;
}

export interface CustomisationDiffSummary {
  readonly hasChanges: boolean;
  readonly addedServiceNames: readonly string[];
  readonly removedOptionalServiceNames: readonly string[];
  readonly changes: readonly CustomisationChangeItem[];
  readonly originalEstimatedTotalInr: number;
  readonly customisedEstimatedTotalInr: number;
  readonly costDeltaInr: number;
  readonly costDeltaPercent: number | null;
  readonly originalUnpricedCount: number;
  readonly customisedUnpricedCount: number;
}

export interface CustomisationValidationResult {
  readonly isValid: boolean;
  readonly errors: readonly string[];
  readonly fieldErrors: Readonly<Record<string, string>>;
}

export interface ServiceEligibilityResult {
  readonly eligible: boolean;
  readonly reason?: string;
}
