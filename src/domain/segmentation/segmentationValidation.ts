import { CATALOGUE_SERVICES } from '../../data/catalogue';
import type { CatalogueService } from '../../types/catalogue';
import type {
  SegmentationValidationResult,
  SegmentedProgrammeState,
  WorkforceAllocationStatus,
} from '../../types/segmentation';
import {
  isValidEligibleEmployeeCount,
  isValidParticipationPercent,
  isValidServiceQuantity,
  MAX_ELIGIBLE_EMPLOYEES,
  MAX_PARTICIPATION_PERCENT,
  MAX_SERVICE_QUANTITY,
  MIN_PARTICIPATION_PERCENT,
  MIN_SERVICE_QUANTITY,
} from '../pricing/pricingValidation';
import { isValidScheduleCadence } from '../templates/templateValidation';

export const MAX_SEGMENTS = 12;
export const MAX_TIERS = 6;
export const MAX_SEGMENT_NAME_LENGTH = 64;
export const MAX_TIER_NAME_LENGTH = 48;

export function normalizeLabel(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function isValidSegmentName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= MAX_SEGMENT_NAME_LENGTH;
}

export function isValidTierName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed.length >= 2 && trimmed.length <= MAX_TIER_NAME_LENGTH;
}

/**
 * Validates workforce segments, benefit tiers, active catalogue service assignments,
 * duplicate naming, and consistency with the corporate workforce baseline.
 * Never mutates the original corporate workforce count.
 */
export function validateSegmentedProgramme(
  state: SegmentedProgrammeState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
): SegmentationValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const fieldErrors: Record<string, string> = {};
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));

  // 1. Validate benefit tiers
  if (state.tiers.length === 0) {
    errors.push('At least one benefit tier must be defined.');
  }

  const tierIds = new Set<string>();
  const tierNamesSeen = new Set<string>();
  for (const tier of state.tiers) {
    tierIds.add(tier.id);

    if (!isValidTierName(tier.name)) {
      const msg = `Tier name must be between 2 and ${String(MAX_TIER_NAME_LENGTH)} characters.`;
      errors.push(msg);
      fieldErrors[`tier-name-${tier.id}`] = msg;
    } else {
      const normalized = normalizeLabel(tier.name);
      if (tierNamesSeen.has(normalized)) {
        const msg = `Duplicate benefit tier name "${tier.name.trim()}" is not permitted.`;
        errors.push(msg);
        fieldErrors[`tier-name-${tier.id}`] = msg;
      }
      tierNamesSeen.add(normalized);
    }

    const tierServiceIds = new Set<string>();
    for (const assignment of tier.services) {
      if (tierServiceIds.has(assignment.serviceId)) {
        errors.push(
          `Duplicate service "${assignment.serviceId}" inside tier "${tier.name}".`,
        );
        continue;
      }
      tierServiceIds.add(assignment.serviceId);

      const service = serviceMap.get(assignment.serviceId);
      if (service?.status !== 'active') {
        errors.push(
          `Service "${assignment.serviceId}" in tier "${tier.name}" is missing or inactive in the Phase 6 Catalogue.`,
        );
        continue;
      }

      if (!service.deliveryModes.includes(assignment.deliveryMode)) {
        const msg = `Selected delivery mode is not supported by ${service.name}.`;
        errors.push(msg);
        fieldErrors[`tier-delivery-${tier.id}-${assignment.serviceId}`] = msg;
      }
      if (!isValidScheduleCadence(assignment.cadence)) {
        errors.push(`Invalid cadence for ${service.name} in tier "${tier.name}".`);
      }
      if (!isValidParticipationPercent(assignment.participationPercent)) {
        const msg = `Participation for ${service.name} must be between ${String(MIN_PARTICIPATION_PERCENT)}% and ${String(MAX_PARTICIPATION_PERCENT)}%.`;
        errors.push(msg);
        fieldErrors[`tier-participation-${tier.id}-${assignment.serviceId}`] = msg;
      }
      if (!isValidServiceQuantity(assignment.quantity)) {
        const msg = `Quantity for ${service.name} must be between ${String(MIN_SERVICE_QUANTITY)} and ${String(MAX_SERVICE_QUANTITY)}.`;
        errors.push(msg);
        fieldErrors[`tier-quantity-${tier.id}-${assignment.serviceId}`] = msg;
      }
    }
  }

  // 2. Validate corporate-wide services
  const corpServiceIds = new Set<string>();
  for (const corpSvc of state.corporateWideServices) {
    if (corpServiceIds.has(corpSvc.serviceId)) {
      errors.push(`Duplicate corporate-wide service "${corpSvc.serviceId}" detected.`);
      continue;
    }
    corpServiceIds.add(corpSvc.serviceId);

    const service = serviceMap.get(corpSvc.serviceId);
    if (service?.status !== 'active') {
      errors.push(
        `Corporate-wide service "${corpSvc.serviceId}" is missing or inactive in the Phase 6 Catalogue.`,
      );
      continue;
    }
    if (!isValidParticipationPercent(corpSvc.participationPercent)) {
      const msg = `Coverage/participation for ${service.name} must be between ${String(MIN_PARTICIPATION_PERCENT)}% and ${String(MAX_PARTICIPATION_PERCENT)}%.`;
      errors.push(msg);
      fieldErrors[`corp-participation-${corpSvc.serviceId}`] = msg;
    }
    if (!isValidServiceQuantity(corpSvc.quantity)) {
      const msg = `Quantity for ${service.name} must be between ${String(MIN_SERVICE_QUANTITY)} and ${String(MAX_SERVICE_QUANTITY)}.`;
      errors.push(msg);
      fieldErrors[`corp-quantity-${corpSvc.serviceId}`] = msg;
    }
  }

  // 3. Validate workforce segments & headcount consistency
  if (state.segments.length === 0) {
    errors.push('Define at least one workforce segment to allocate your employees.');
  }

  const segmentNamesSeen = new Set<string>();
  let allocatedEmployeeCount = 0;

  for (const segment of state.segments) {
    if (!isValidSegmentName(segment.name)) {
      const msg = `Segment name must be between 2 and ${String(MAX_SEGMENT_NAME_LENGTH)} characters.`;
      errors.push(msg);
      fieldErrors[`segment-name-${segment.id}`] = msg;
    } else {
      const normalized = normalizeLabel(segment.name);
      if (segmentNamesSeen.has(normalized)) {
        const msg = `Duplicate segment name "${segment.name.trim()}" is not permitted.`;
        errors.push(msg);
        fieldErrors[`segment-name-${segment.id}`] = msg;
      }
      segmentNamesSeen.add(normalized);
    }

    if (!isValidEligibleEmployeeCount(segment.employeeCount)) {
      const msg = `Segment employee count must be a whole number between 1 and ${MAX_ELIGIBLE_EMPLOYEES.toLocaleString('en-IN')}.`;
      errors.push(msg);
      fieldErrors[`segment-count-${segment.id}`] = msg;
    } else {
      allocatedEmployeeCount += segment.employeeCount;
    }

    if (!tierIds.has(segment.tierId)) {
      const msg = `Segment "${segment.name || segment.id}" references an unknown benefit tier.`;
      errors.push(msg);
      fieldErrors[`segment-tier-${segment.id}`] = msg;
    }

    const segAddonIds = new Set<string>();
    for (const addon of segment.additionalServices) {
      if (segAddonIds.has(addon.serviceId)) {
        errors.push(
          `Duplicate segment-specific service "${addon.serviceId}" in "${segment.name}".`,
        );
        continue;
      }
      segAddonIds.add(addon.serviceId);

      const service = serviceMap.get(addon.serviceId);
      if (service?.status !== 'active') {
        errors.push(
          `Segment-specific service "${addon.serviceId}" in "${segment.name}" is missing or inactive.`,
        );
        continue;
      }
      if (!isValidParticipationPercent(addon.participationPercent)) {
        const msg = `Participation for ${service.name} in ${segment.name} must be between ${String(MIN_PARTICIPATION_PERCENT)}% and ${String(MAX_PARTICIPATION_PERCENT)}%.`;
        errors.push(msg);
        fieldErrors[`segment-participation-${segment.id}-${addon.serviceId}`] = msg;
      }
      if (!isValidServiceQuantity(addon.quantity)) {
        const msg = `Quantity for ${service.name} in ${segment.name} must be between ${String(MIN_SERVICE_QUANTITY)} and ${String(MAX_SERVICE_QUANTITY)}.`;
        errors.push(msg);
        fieldErrors[`segment-quantity-${segment.id}-${addon.serviceId}`] = msg;
      }
    }
  }

  // 4. Workforce reconciliation against corporate baseline (never mutates baseline)
  const totalWorkforceCount = Math.max(1, state.corporateWorkforceCount);
  let workforceStatus: WorkforceAllocationStatus = 'exact';
  let unallocatedEmployeeCount = 0;
  let overAllocatedByCount = 0;

  if (allocatedEmployeeCount === 0) {
    workforceStatus = 'empty';
    unallocatedEmployeeCount = totalWorkforceCount;
    warnings.push(
      `No employees are currently allocated across segments (${totalWorkforceCount.toLocaleString('en-IN')} unallocated). Unallocated employees are not assumed to receive coverage.`,
    );
  } else if (allocatedEmployeeCount < totalWorkforceCount) {
    workforceStatus = 'under_allocated';
    unallocatedEmployeeCount = totalWorkforceCount - allocatedEmployeeCount;
    warnings.push(
      `${unallocatedEmployeeCount.toLocaleString('en-IN')} of ${totalWorkforceCount.toLocaleString('en-IN')} employees are currently unallocated. Unallocated employees are excluded from coverage and cost calculations.`,
    );
  } else if (allocatedEmployeeCount > totalWorkforceCount) {
    workforceStatus = 'over_allocated';
    overAllocatedByCount = allocatedEmployeeCount - totalWorkforceCount;
    const msg = `Total allocated employees (${allocatedEmployeeCount.toLocaleString('en-IN')}) exceed the corporate workforce baseline (${totalWorkforceCount.toLocaleString('en-IN')}) by ${overAllocatedByCount.toLocaleString('en-IN')}. Reduce segment counts or update headcount in Phase 3/Phase 10.`;
    errors.push(msg);
    fieldErrors.workforceAllocation = msg;
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    fieldErrors,
    workforceStatus,
    totalWorkforceCount,
    allocatedEmployeeCount,
    unallocatedEmployeeCount,
    overAllocatedByCount,
  };
}
