import {
  CATALOGUE_CATEGORIES,
  DELIVERY_MODE_OPTIONS,
  FAMILY_APPLICABILITY_OPTIONS,
  LOCATION_APPLICABILITY_OPTIONS,
  SERVICE_TYPE_OPTIONS,
} from '../../data/catalogue';
import type {
  CatalogueCategoryDefinition,
  CatalogueCategoryId,
  CatalogueDeliveryMode,
  CatalogueService,
  CatalogueServiceType,
  CatalogueValidationIssue,
  FamilyApplicability,
  LocationApplicability,
} from '../../types/catalogue';
import { sanitizeText } from '../inputValidation';

export const MAX_CATALOGUE_SEARCH_LENGTH = 120;

const VALID_DELIVERY_MODES = new Set<string>(
  DELIVERY_MODE_OPTIONS.map((item) => item.id),
);
const VALID_SERVICE_TYPES = new Set<string>(SERVICE_TYPE_OPTIONS.map((item) => item.id));
const VALID_FAMILY_OPTIONS = new Set<string>(
  FAMILY_APPLICABILITY_OPTIONS.map((item) => item.id),
);
const VALID_LOCATION_OPTIONS = new Set<string>(
  LOCATION_APPLICABILITY_OPTIONS.map((item) => item.id),
);

/**
 * Sanitizes untrusted search input by removing control characters, collapsing
 * whitespace, and enforcing a safe maximum length.
 */
export function sanitizeCatalogueSearchQuery(rawQuery: string): string {
  const cleaned = sanitizeText(rawQuery);
  return cleaned.slice(0, MAX_CATALOGUE_SEARCH_LENGTH);
}

export function isValidCategoryId(
  value: string,
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): value is CatalogueCategoryId {
  return categories.some((category) => category.id === value);
}

export function isValidDeliveryMode(value: string): value is CatalogueDeliveryMode {
  return VALID_DELIVERY_MODES.has(value);
}

export function isValidServiceType(value: string): value is CatalogueServiceType {
  return VALID_SERVICE_TYPES.has(value);
}

export function isValidFamilyApplicability(value: string): value is FamilyApplicability {
  return VALID_FAMILY_OPTIONS.has(value);
}

export function isValidLocationApplicability(
  value: string,
): value is LocationApplicability {
  return VALID_LOCATION_OPTIONS.has(value);
}

/**
 * Validates structural and referential integrity of a catalogue dataset so
 * future dataset updates remain strongly verified.
 */
export function validateCatalogueDataset(
  services: readonly CatalogueService[],
  categories: readonly CatalogueCategoryDefinition[] = CATALOGUE_CATEGORIES,
): readonly CatalogueValidationIssue[] {
  const issues: CatalogueValidationIssue[] = [];
  const categoryIds = new Set<string>();
  const serviceIds = new Set<string>();

  for (const category of categories) {
    if (category.id.trim().length === 0) {
      issues.push({ field: 'category.id', message: 'Category ID must not be empty.' });
    } else if (categoryIds.has(category.id)) {
      issues.push({
        field: 'category.id',
        message: `Duplicate category ID "${category.id}".`,
      });
    } else {
      categoryIds.add(category.id);
    }

    if (category.name.trim().length === 0) {
      issues.push({
        field: 'category.name',
        message: `Category "${category.id}" is missing a name.`,
      });
    }
  }

  for (const service of services) {
    if (service.id.trim().length === 0) {
      issues.push({ field: 'id', message: 'Service ID must not be empty.' });
    } else if (serviceIds.has(service.id)) {
      issues.push({
        serviceId: service.id,
        field: 'id',
        message: `Duplicate service ID "${service.id}".`,
      });
    } else {
      serviceIds.add(service.id);
    }

    if (service.name.trim().length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'name',
        message: 'Service name must not be empty.',
      });
    }

    if (!categoryIds.has(service.categoryId)) {
      issues.push({
        serviceId: service.id,
        field: 'categoryId',
        message: `Unknown category ID "${service.categoryId}".`,
      });
    }

    if (service.shortDescription.trim().length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'shortDescription',
        message: 'Short description must not be empty.',
      });
    }

    if (service.detailedDescription.trim().length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'detailedDescription',
        message: 'Detailed description must not be empty.',
      });
    }

    if (service.deliveryModes.length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'deliveryModes',
        message: 'Service must specify at least one delivery mode.',
      });
    }

    if (service.includedComponents.length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'includedComponents',
        message: 'Service must list at least one included component.',
      });
    }

    if (service.exclusionsOrLimitations.length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'exclusionsOrLimitations',
        message: 'Service must document at least one exclusion or limitation.',
      });
    }

    if (service.tags.length === 0) {
      issues.push({
        serviceId: service.id,
        field: 'tags',
        message: 'Service must provide at least one search tag.',
      });
    }
  }

  return issues;
}
