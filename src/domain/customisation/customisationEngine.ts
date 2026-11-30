import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { getServicePricingRule } from '../../data/servicePricing';
import type { AssessmentData, ProgrammeDuration } from '../../types/assessment';
import type { CatalogueService } from '../../types/catalogue';
import type {
  CustomisationChangeItem,
  CustomisationDiffSummary,
  CustomisationValidationResult,
  CustomisedPackageState,
  CustomisedServiceConfig,
  ServiceEligibilityResult,
} from '../../types/customisation';
import type { PackagePricingSummary } from '../../types/pricing';
import type { ProgrammeDurationMonths } from '../../types/programmeTemplate';
import type { ProgrammeRecommendation } from '../../types/recommendation';
import { getDeliveryModeLabel } from '../catalogue/catalogueEngine';
import {
  isValidEligibleEmployeeCount,
  isValidParticipationPercent,
  isValidServiceQuantity,
  MAX_ELIGIBLE_EMPLOYEES,
  MAX_PARTICIPATION_PERCENT,
  MAX_SERVICE_QUANTITY,
  MIN_ELIGIBLE_EMPLOYEES,
  MIN_PARTICIPATION_PERCENT,
  MIN_SERVICE_QUANTITY,
} from '../pricing/pricingValidation';
import { formatDurationLabel, getCadenceLabel } from '../templates/templateEngine';
import { isValidScheduleCadence } from '../templates/templateValidation';

const ASSESSMENT_TO_MONTHS: Readonly<
  Record<ProgrammeDuration, ProgrammeDurationMonths | null>
> = {
  '3_months': 3,
  '6_months': 6,
  '9_months': 9,
  '12_months': 12,
  flexible: null,
};

function resolveInitialDuration(
  recommendation: ProgrammeRecommendation,
  assessmentData: AssessmentData,
): ProgrammeDurationMonths {
  const { template } = recommendation.resolvedTemplate;
  const requested = ASSESSMENT_TO_MONTHS[assessmentData.programmeDuration];
  if (requested !== null && template.supportedDurations.includes(requested)) {
    return requested;
  }
  return template.defaultDurationMonths;
}

/**
 * Constructs an immutable baseline CustomisedPackageState directly from the
 * Phase 9 preferred recommendation and confirmed Phase 3 Assessment.
 */
export function buildBaselinePackageState(
  recommendation: ProgrammeRecommendation,
  assessmentData: AssessmentData,
  contextFingerprint: string,
): CustomisedPackageState {
  const { template, resolvedComponents } = recommendation.resolvedTemplate;
  const parsedCount = Number(assessmentData.employeeCount.trim());
  const eligibleEmployeeCount = isValidEligibleEmployeeCount(parsedCount)
    ? parsedCount
    : 100;
  const durationMonths = resolveInitialDuration(recommendation, assessmentData);

  const services: CustomisedServiceConfig[] = resolvedComponents.flatMap((item) => {
    if (!item.service) {
      return [];
    }
    const service = item.service;
    const rule = getServicePricingRule(service.id);
    const isMandatory = item.component.inclusionTier === 'core';
    const defaultDeliveryMode = service.deliveryModes[0] ?? 'digital';
    const mandatoryReason = isMandatory
      ? (item.component.inclusionRule ??
        `Core ${item.component.componentRole.toLowerCase()} required by ${template.name} structure.`)
      : undefined;

    return [
      {
        serviceId: service.id,
        source: isMandatory ? 'template_core' : 'template_optional',
        isMandatory,
        ...(mandatoryReason ? { mandatoryReason } : {}),
        componentRole: item.component.componentRole,
        deliveryMode: defaultDeliveryMode,
        cadence: item.component.cadence,
        participationPercent: rule?.defaultParticipationPercent ?? 100,
        quantity: rule?.defaultQuantity ?? 1,
      },
    ];
  });

  return {
    baseTemplateId: template.id,
    contextFingerprint,
    durationMonths,
    eligibleEmployeeCount,
    services,
  };
}

/**
 * Checks whether a Phase 6 Catalogue service can be added as an optional add-on
 * to the customised package without violating template or catalogue rules.
 */
export function checkCatalogueServiceEligibility(
  serviceId: string,
  state: CustomisedPackageState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): ServiceEligibilityResult {
  const service = catalogueServices.find((s) => s.id === serviceId);
  if (!service) {
    return {
      eligible: false,
      reason: 'Service does not exist in the Phase 6 Wellness Catalogue.',
    };
  }
  if (service.status !== 'active') {
    return {
      eligible: false,
      reason: 'Inactive catalogue services cannot be added to a corporate package.',
    };
  }
  if (state.services.some((item) => item.serviceId === serviceId)) {
    return {
      eligible: false,
      reason: 'This service is already included in the package.',
    };
  }
  return { eligible: true };
}

/**
 * Builds a default CustomisedServiceConfig for a Phase 6 Catalogue add-on or a
 * re-added template optional service.
 */
export function buildOptionalServiceConfig(
  service: CatalogueService,
  recommendation: ProgrammeRecommendation,
): CustomisedServiceConfig {
  const templateMatch = recommendation.resolvedTemplate.optionalComponents.find(
    (item) => item.component.catalogueServiceId === service.id,
  );
  const rule = getServicePricingRule(service.id);

  return {
    serviceId: service.id,
    source: templateMatch ? 'template_optional' : 'catalogue_addon',
    isMandatory: false,
    componentRole: templateMatch
      ? templateMatch.component.componentRole
      : 'Optional Catalogue Add-On',
    deliveryMode: service.deliveryModes[0] ?? 'digital',
    cadence: templateMatch ? templateMatch.component.cadence : 'continuous',
    participationPercent: rule?.defaultParticipationPercent ?? 100,
    quantity: rule?.defaultQuantity ?? 1,
  };
}

/**
 * Validates all customisation constraints: mandatory core presence, valid active
 * catalogue references, supported duration, headcount bounds, delivery compatibility,
 * participation percentages, cadences, and quantities.
 */
export function validateCustomisedPackage(
  state: CustomisedPackageState,
  recommendation: ProgrammeRecommendation,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): CustomisationValidationResult {
  const errors: string[] = [];
  const fieldErrors: Record<string, string> = {};
  const { template, coreComponents } = recommendation.resolvedTemplate;
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));

  if (!template.supportedDurations.includes(state.durationMonths)) {
    const msg = `Duration (${formatDurationLabel(state.durationMonths)}) is not supported by ${template.name}.`;
    errors.push(msg);
    fieldErrors.durationMonths = msg;
  }

  if (!isValidEligibleEmployeeCount(state.eligibleEmployeeCount)) {
    const msg = `Eligible employee count must be a whole number between ${String(MIN_ELIGIBLE_EMPLOYEES)} and ${MAX_ELIGIBLE_EMPLOYEES.toLocaleString('en-IN')}.`;
    errors.push(msg);
    fieldErrors.eligibleEmployeeCount = msg;
  }

  const includedIds = new Set<string>();
  for (const config of state.services) {
    if (includedIds.has(config.serviceId)) {
      errors.push(`Duplicate service "${config.serviceId}" detected in package.`);
      continue;
    }
    includedIds.add(config.serviceId);

    const catalogService = serviceMap.get(config.serviceId);
    if (catalogService?.status !== 'active') {
      errors.push(
        `Service "${config.serviceId}" is missing or inactive in the Phase 6 Catalogue.`,
      );
      continue;
    }

    if (!catalogService.deliveryModes.includes(config.deliveryMode)) {
      const msg = `Selected delivery mode is not supported by ${catalogService.name}.`;
      errors.push(msg);
      fieldErrors[`delivery-${config.serviceId}`] = msg;
    }

    if (!isValidScheduleCadence(config.cadence)) {
      const msg = `Invalid cadence for ${catalogService.name}.`;
      errors.push(msg);
      fieldErrors[`cadence-${config.serviceId}`] = msg;
    }

    if (!isValidParticipationPercent(config.participationPercent)) {
      const msg = `Coverage/participation for ${catalogService.name} must be between ${String(MIN_PARTICIPATION_PERCENT)}% and ${String(MAX_PARTICIPATION_PERCENT)}%.`;
      errors.push(msg);
      fieldErrors[`participation-${config.serviceId}`] = msg;
    }

    if (!isValidServiceQuantity(config.quantity)) {
      const msg = `Quantity for ${catalogService.name} must be a whole number between ${String(MIN_SERVICE_QUANTITY)} and ${String(MAX_SERVICE_QUANTITY)}.`;
      errors.push(msg);
      fieldErrors[`quantity-${config.serviceId}`] = msg;
    }
  }

  // Enforce mandatory core services cannot be removed
  for (const core of coreComponents) {
    if (!includedIds.has(core.component.catalogueServiceId)) {
      const name = core.service?.name ?? core.component.catalogueServiceId;
      errors.push(`Mandatory core service "${name}" cannot be removed.`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    fieldErrors,
  };
}

/**
 * Computes a transparent diff between the immutable original recommended template
 * baseline and the user's customised package + estimated pricing impact.
 */
export function computeCustomisationDiff(
  baseline: CustomisedPackageState,
  customised: CustomisedPackageState,
  baselinePricing: PackagePricingSummary,
  customisedPricing: PackagePricingSummary,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): CustomisationDiffSummary {
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));
  const baselineById = new Map(baseline.services.map((s) => [s.serviceId, s]));
  const customisedById = new Map(customised.services.map((s) => [s.serviceId, s]));

  const changes: CustomisationChangeItem[] = [];
  const addedServiceNames: string[] = [];
  const removedOptionalServiceNames: string[] = [];

  if (baseline.durationMonths !== customised.durationMonths) {
    changes.push({
      id: 'change-duration',
      kind: 'duration_changed',
      label: 'Programme duration',
      originalValue: formatDurationLabel(baseline.durationMonths),
      customisedValue: formatDurationLabel(customised.durationMonths),
    });
  }

  if (baseline.eligibleEmployeeCount !== customised.eligibleEmployeeCount) {
    changes.push({
      id: 'change-headcount',
      kind: 'headcount_changed',
      label: 'Eligible employee count',
      originalValue: baseline.eligibleEmployeeCount.toLocaleString('en-IN'),
      customisedValue: customised.eligibleEmployeeCount.toLocaleString('en-IN'),
    });
  }

  // Added services
  for (const item of customised.services) {
    if (!baselineById.has(item.serviceId)) {
      const name = serviceMap.get(item.serviceId)?.name ?? item.serviceId;
      addedServiceNames.push(name);
      changes.push({
        id: `added-${item.serviceId}`,
        kind: 'added_service',
        label: `Added: ${name}`,
        originalValue: 'Not included',
        customisedValue: 'Optional add-on included',
      });
    }
  }

  // Removed optional services
  for (const item of baseline.services) {
    if (!customisedById.has(item.serviceId)) {
      const name = serviceMap.get(item.serviceId)?.name ?? item.serviceId;
      removedOptionalServiceNames.push(name);
      changes.push({
        id: `removed-${item.serviceId}`,
        kind: 'removed_optional',
        label: `Removed optional: ${name}`,
        originalValue: 'Included (optional)',
        customisedValue: 'Removed',
      });
    }
  }

  // Modified service-level configurations
  for (const curr of customised.services) {
    const orig = baselineById.get(curr.serviceId);
    if (!orig) {
      continue;
    }
    const name = serviceMap.get(curr.serviceId)?.name ?? curr.serviceId;

    if (orig.participationPercent !== curr.participationPercent) {
      changes.push({
        id: `coverage-${curr.serviceId}`,
        kind: 'coverage_changed',
        label: `${name} · Coverage / participation`,
        originalValue: `${String(orig.participationPercent)}%`,
        customisedValue: `${String(curr.participationPercent)}%`,
      });
    }
    if (orig.quantity !== curr.quantity) {
      changes.push({
        id: `quantity-${curr.serviceId}`,
        kind: 'quantity_changed',
        label: `${name} · Quantity / sessions`,
        originalValue: String(orig.quantity),
        customisedValue: String(curr.quantity),
      });
    }
    if (orig.cadence !== curr.cadence) {
      changes.push({
        id: `cadence-${curr.serviceId}`,
        kind: 'cadence_changed',
        label: `${name} · Cadence`,
        originalValue: getCadenceLabel(orig.cadence),
        customisedValue: getCadenceLabel(curr.cadence),
      });
    }
    if (orig.deliveryMode !== curr.deliveryMode) {
      changes.push({
        id: `delivery-${curr.serviceId}`,
        kind: 'delivery_changed',
        label: `${name} · Delivery mode`,
        originalValue: getDeliveryModeLabel(orig.deliveryMode),
        customisedValue: getDeliveryModeLabel(curr.deliveryMode),
      });
    }
  }

  const originalTotal = baselinePricing.estimatedTotalProgrammeCostInr;
  const customisedTotal = customisedPricing.estimatedTotalProgrammeCostInr;
  const costDeltaInr = customisedTotal - originalTotal;
  const costDeltaPercent =
    originalTotal > 0 ? Math.round((costDeltaInr / originalTotal) * 100) : null;

  return {
    hasChanges: changes.length > 0,
    addedServiceNames,
    removedOptionalServiceNames,
    changes,
    originalEstimatedTotalInr: originalTotal,
    customisedEstimatedTotalInr: customisedTotal,
    costDeltaInr,
    costDeltaPercent,
    originalUnpricedCount: baselinePricing.unpricedServiceCount,
    customisedUnpricedCount: customisedPricing.unpricedServiceCount,
  };
}
