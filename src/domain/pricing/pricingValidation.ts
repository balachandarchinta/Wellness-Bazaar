import { CATALOGUE_SERVICES } from '../../data/catalogue';
import { SERVICE_PRICING_RULES } from '../../data/servicePricing';
import type { CatalogueService } from '../../types/catalogue';
import type { PricingValidationIssue, ServicePricingRule } from '../../types/pricing';

export const MIN_ELIGIBLE_EMPLOYEES = 1;
export const MAX_ELIGIBLE_EMPLOYEES = 1_000_000;
export const MIN_PARTICIPATION_PERCENT = 1;
export const MAX_PARTICIPATION_PERCENT = 100;
export const MIN_SERVICE_QUANTITY = 1;
export const MAX_SERVICE_QUANTITY = 24;

export function isValidEligibleEmployeeCount(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= MIN_ELIGIBLE_EMPLOYEES &&
    value <= MAX_ELIGIBLE_EMPLOYEES
  );
}

export function isValidParticipationPercent(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= MIN_PARTICIPATION_PERCENT &&
    value <= MAX_PARTICIPATION_PERCENT
  );
}

export function isValidServiceQuantity(value: number): boolean {
  return (
    Number.isInteger(value) &&
    value >= MIN_SERVICE_QUANTITY &&
    value <= MAX_SERVICE_QUANTITY
  );
}

/**
 * Verifies referential and structural integrity of the illustrative pricing dataset
 * against Phase 6 Catalogue services.
 */
export function validatePricingDataset(
  rules: readonly ServicePricingRule[] = SERVICE_PRICING_RULES,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): readonly PricingValidationIssue[] {
  const issues: PricingValidationIssue[] = [];
  const serviceIds = new Set(catalogueServices.map((s) => s.id));
  const seen = new Set<string>();

  for (const rule of rules) {
    if (seen.has(rule.serviceId)) {
      issues.push({
        serviceId: rule.serviceId,
        field: 'serviceId',
        message: `Duplicate pricing rule for service "${rule.serviceId}".`,
      });
    } else {
      seen.add(rule.serviceId);
    }

    if (!serviceIds.has(rule.serviceId)) {
      issues.push({
        serviceId: rule.serviceId,
        field: 'serviceId',
        message: `Pricing rule references unknown catalogue service "${rule.serviceId}".`,
      });
    }

    if (rule.pricingStatus === 'priced') {
      if (
        rule.indicativeRateInr === undefined ||
        !Number.isFinite(rule.indicativeRateInr) ||
        rule.indicativeRateInr <= 0
      ) {
        issues.push({
          serviceId: rule.serviceId,
          field: 'indicativeRateInr',
          message: 'Priced service rule must specify a positive indicative rate.',
        });
      }
      if (!rule.unit) {
        issues.push({
          serviceId: rule.serviceId,
          field: 'unit',
          message: 'Priced service rule must specify a pricing unit.',
        });
      }
    } else if (!rule.unpricedReason) {
      issues.push({
        serviceId: rule.serviceId,
        field: 'unpricedReason',
        message: 'Unpriced service rule must disclose why it is unpriced.',
      });
    }

    if (rule.assumptions.length === 0) {
      issues.push({
        serviceId: rule.serviceId,
        field: 'assumptions',
        message: 'Pricing rule must document at least one transparent assumption.',
      });
    }
  }

  for (const service of catalogueServices) {
    if (service.status === 'active' && !seen.has(service.id)) {
      issues.push({
        serviceId: service.id,
        field: 'coverage',
        message: `Active catalogue service "${service.id}" is missing a pricing rule entry.`,
      });
    }
  }

  return issues;
}
