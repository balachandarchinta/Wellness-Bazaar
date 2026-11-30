import { CATALOGUE_SERVICES } from '../../data/catalogue';
import {
  PRICING_ESTIMATE_DISCLAIMER,
  SERVICE_PRICING_RULES,
} from '../../data/servicePricing';
import type { CatalogueCategoryId, CatalogueService } from '../../types/catalogue';
import type {
  CustomisedPackageState,
  CustomisedServiceConfig,
} from '../../types/customisation';
import type {
  CategoryCostBreakdown,
  PackagePricingSummary,
  RecurrenceCostTotals,
  ServiceCostLineItem,
  ServicePricingRule,
} from '../../types/pricing';
import { getCategoryName } from '../catalogue/catalogueEngine';

export function formatInrAmount(amount: number): string {
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  return `${sign}₹${new Intl.NumberFormat('en-IN').format(Math.abs(rounded))}`;
}

function calculateSingleServiceLineItem(
  config: CustomisedServiceConfig,
  service: CatalogueService,
  rule: ServicePricingRule | undefined,
  eligibleEmployeeCount: number,
  durationMonths: number,
): ServiceCostLineItem {
  const categoryName = getCategoryName(service.categoryId);
  const inclusionTier = config.isMandatory ? 'core' : 'optional';

  if (
    rule?.pricingStatus !== 'priced' ||
    rule.indicativeRateInr === undefined ||
    !rule.unit
  ) {
    return {
      serviceId: service.id,
      serviceName: service.name,
      categoryId: service.categoryId,
      categoryName,
      inclusionTier,
      pricingStatus: 'unpriced',
      recurrenceType: 'unpriced',
      unitLabel: rule?.unitLabel ?? 'Unpriced service',
      rateInr: null,
      effectiveQuantity: config.quantity,
      participatingEmployees: null,
      quantityExplanation: 'Not priced in illustrative rate dataset',
      calculationFormula: 'Excluded from numeric total — requires provider scoping',
      monthlyEquivalentInr: null,
      annualEquivalentInr: null,
      totalDurationCostInr: null,
      assumptions: rule?.assumptions ?? [
        'No defensible illustrative pricing assumption is available for this service.',
      ],
      unpricedReason:
        rule?.unpricedReason ??
        'No indicative unit rate is available for this service in the sample dataset.',
    };
  }

  const rate = rule.indicativeRateInr;
  const pct = config.participationPercent;
  const coveredHeadcount = Math.max(1, Math.round((eligibleEmployeeCount * pct) / 100));

  let effectiveQuantity = coveredHeadcount;
  let participatingEmployees: number | null = coveredHeadcount;
  let quantityExplanation = '';
  let calculationFormula = '';
  let totalDurationCostInr = 0;
  let annualEquivalentInr = 0;
  let monthlyEquivalentInr = 0;

  switch (rule.unit) {
    case 'per_employee_per_month': {
      effectiveQuantity = coveredHeadcount;
      monthlyEquivalentInr = coveredHeadcount * rate;
      annualEquivalentInr = monthlyEquivalentInr * 12;
      totalDurationCostInr = monthlyEquivalentInr * durationMonths;
      quantityExplanation = `${coveredHeadcount.toLocaleString('en-IN')} employees (${String(pct)}% of ${eligibleEmployeeCount.toLocaleString('en-IN')}) × ${String(durationMonths)} months`;
      calculationFormula = `${coveredHeadcount.toLocaleString('en-IN')} × ${formatInrAmount(rate)}/mo × ${String(durationMonths)} mo`;
      break;
    }

    case 'per_employee_per_year': {
      effectiveQuantity = coveredHeadcount;
      annualEquivalentInr = coveredHeadcount * rate;
      totalDurationCostInr = Math.round(annualEquivalentInr * (durationMonths / 12));
      monthlyEquivalentInr = Math.round(totalDurationCostInr / durationMonths);
      quantityExplanation = `${coveredHeadcount.toLocaleString('en-IN')} employees (${String(pct)}% of ${eligibleEmployeeCount.toLocaleString('en-IN')})`;
      calculationFormula =
        durationMonths === 12
          ? `${coveredHeadcount.toLocaleString('en-IN')} × ${formatInrAmount(rate)}/yr`
          : `${coveredHeadcount.toLocaleString('en-IN')} × ${formatInrAmount(rate)}/yr × (${String(durationMonths)}/12)`;
      break;
    }

    case 'per_participant_one_time': {
      effectiveQuantity = coveredHeadcount;
      totalDurationCostInr = coveredHeadcount * rate;
      annualEquivalentInr = totalDurationCostInr;
      monthlyEquivalentInr = Math.round(totalDurationCostInr / durationMonths);
      quantityExplanation = `${coveredHeadcount.toLocaleString('en-IN')} participating employees (${String(pct)}% assumed uptake, one-time)`;
      calculationFormula = `${coveredHeadcount.toLocaleString('en-IN')} participants × ${formatInrAmount(rate)} (one-time)`;
      break;
    }

    case 'per_participant_per_cycle': {
      const cycleMonths = rule.cycleMonths ?? 12;
      const cycleFactor = durationMonths / cycleMonths;
      effectiveQuantity = coveredHeadcount;
      totalDurationCostInr = Math.round(coveredHeadcount * rate * cycleFactor);
      annualEquivalentInr = Math.round(coveredHeadcount * rate * (12 / cycleMonths));
      monthlyEquivalentInr = Math.round(totalDurationCostInr / durationMonths);
      quantityExplanation = `${coveredHeadcount.toLocaleString('en-IN')} enrolled participants (${String(pct)}% assumed enrolment across ${String(durationMonths)}m)`;
      calculationFormula = `${coveredHeadcount.toLocaleString('en-IN')} × ${formatInrAmount(rate)}/${String(cycleMonths)}m × (${String(durationMonths)}/${String(cycleMonths)})`;
      break;
    }

    case 'per_event': {
      effectiveQuantity = config.quantity;
      participatingEmployees = null;
      totalDurationCostInr = config.quantity * rate;
      annualEquivalentInr = Math.round(totalDurationCostInr * (12 / durationMonths));
      monthlyEquivalentInr = Math.round(totalDurationCostInr / durationMonths);
      quantityExplanation = `${String(config.quantity)} scheduled session(s) / event(s) over ${String(durationMonths)} months`;
      calculationFormula = `${String(config.quantity)} event(s) × ${formatInrAmount(rate)}/event`;
      break;
    }
  }

  return {
    serviceId: service.id,
    serviceName: service.name,
    categoryId: service.categoryId,
    categoryName,
    inclusionTier,
    pricingStatus: 'priced',
    recurrenceType: rule.recurrenceType,
    unitLabel: rule.unitLabel,
    rateInr: rate,
    effectiveQuantity,
    participatingEmployees,
    quantityExplanation,
    calculationFormula,
    monthlyEquivalentInr,
    annualEquivalentInr,
    totalDurationCostInr,
    assumptions: rule.assumptions,
  };
}

/**
 * Pure, deterministic package pricing engine.
 * Computes service-level, recurrence-level, category-level, monthly, annual,
 * total-duration, and per-employee illustrative cost estimates with zero double counting.
 */
export function calculatePackagePricing(
  state: CustomisedPackageState,
  catalogueServices: readonly CatalogueService[] = CATALOGUE_SERVICES,
  pricingRules: readonly ServicePricingRule[] = SERVICE_PRICING_RULES,
): PackagePricingSummary {
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));
  const ruleMap = new Map(pricingRules.map((r) => [r.serviceId, r]));

  // Deduplicate service IDs defensively to guarantee zero double counting
  const seenIds = new Set<string>();
  const lineItems: ServiceCostLineItem[] = [];

  for (const config of state.services) {
    if (seenIds.has(config.serviceId)) {
      continue;
    }
    const service = serviceMap.get(config.serviceId);
    if (!service) {
      continue;
    }
    seenIds.add(config.serviceId);

    const rule = ruleMap.get(config.serviceId);
    lineItems.push(
      calculateSingleServiceLineItem(
        config,
        service,
        rule,
        state.eligibleEmployeeCount,
        state.durationMonths,
      ),
    );
  }

  let estimatedTotalProgrammeCostInr = 0;
  let estimatedAnnualCostInr = 0;
  let coreServicesTotalInr = 0;
  let optionalServicesTotalInr = 0;
  let pricedServiceCount = 0;
  let unpricedServiceCount = 0;
  const unpricedServiceNames: string[] = [];

  let monthlyRecurringInr = 0;
  let annualRecurringInr = 0;
  let oneTimeInr = 0;
  let utilisationBasedInr = 0;

  const categoryTotals = new Map<
    CatalogueCategoryId,
    {
      categoryName: string;
      totalDurationCostInr: number;
      pricedServiceCount: number;
      unpricedServiceCount: number;
    }
  >();

  const participatingCounts: number[] = [];

  for (const item of lineItems) {
    const catEntry = categoryTotals.get(item.categoryId) ?? {
      categoryName: item.categoryName,
      totalDurationCostInr: 0,
      pricedServiceCount: 0,
      unpricedServiceCount: 0,
    };

    if (item.pricingStatus === 'priced' && item.totalDurationCostInr !== null) {
      pricedServiceCount += 1;
      estimatedTotalProgrammeCostInr += item.totalDurationCostInr;
      estimatedAnnualCostInr += item.annualEquivalentInr ?? item.totalDurationCostInr;

      if (item.inclusionTier === 'core') {
        coreServicesTotalInr += item.totalDurationCostInr;
      } else {
        optionalServicesTotalInr += item.totalDurationCostInr;
      }

      if (item.recurrenceType === 'monthly_recurring') {
        monthlyRecurringInr += item.totalDurationCostInr;
      } else if (item.recurrenceType === 'annual_recurring') {
        annualRecurringInr += item.totalDurationCostInr;
      } else if (item.recurrenceType === 'one_time') {
        oneTimeInr += item.totalDurationCostInr;
      } else if (item.recurrenceType === 'utilisation_based') {
        utilisationBasedInr += item.totalDurationCostInr;
      }

      if (item.participatingEmployees !== null) {
        participatingCounts.push(item.participatingEmployees);
      }

      catEntry.totalDurationCostInr += item.totalDurationCostInr;
      catEntry.pricedServiceCount += 1;
    } else {
      unpricedServiceCount += 1;
      unpricedServiceNames.push(item.serviceName);
      catEntry.unpricedServiceCount += 1;
    }

    categoryTotals.set(item.categoryId, catEntry);
  }

  const estimatedMonthlyCostInr = Math.round(
    estimatedTotalProgrammeCostInr / state.durationMonths,
  );
  const costPerEligibleEmployeeInr = Math.round(
    estimatedTotalProgrammeCostInr / Math.max(1, state.eligibleEmployeeCount),
  );

  // Compute participating-employee metric when at least one participation-based service has < 100% uptake
  const hasPartialParticipation = participatingCounts.some(
    (count) => count < state.eligibleEmployeeCount,
  );
  const averageParticipatingEmployees =
    hasPartialParticipation && participatingCounts.length > 0
      ? Math.max(
          1,
          Math.round(
            participatingCounts.reduce((sum, n) => sum + n, 0) /
              participatingCounts.length,
          ),
        )
      : null;

  const costPerParticipatingEmployeeInr =
    averageParticipatingEmployees !== null
      ? Math.round(estimatedTotalProgrammeCostInr / averageParticipatingEmployees)
      : null;

  const categoryBreakdown: CategoryCostBreakdown[] = Array.from(categoryTotals.entries())
    .map(([categoryId, data]) => ({
      categoryId,
      categoryName: data.categoryName,
      totalDurationCostInr: data.totalDurationCostInr,
      pricedServiceCount: data.pricedServiceCount,
      unpricedServiceCount: data.unpricedServiceCount,
      shareOfPricedTotalPercent:
        estimatedTotalProgrammeCostInr > 0
          ? Math.round((data.totalDurationCostInr / estimatedTotalProgrammeCostInr) * 100)
          : 0,
    }))
    .sort((a, b) => {
      if (b.totalDurationCostInr !== a.totalDurationCostInr) {
        return b.totalDurationCostInr - a.totalDurationCostInr;
      }
      return a.categoryName.localeCompare(b.categoryName);
    });

  const recurrenceTotals: RecurrenceCostTotals = {
    monthlyRecurringInr,
    annualRecurringInr,
    oneTimeInr,
    utilisationBasedInr,
  };

  return {
    durationMonths: state.durationMonths,
    eligibleEmployeeCount: state.eligibleEmployeeCount,
    isEstimateComplete: unpricedServiceCount === 0,
    pricedServiceCount,
    unpricedServiceCount,
    unpricedServiceNames,
    estimatedMonthlyCostInr,
    estimatedAnnualCostInr,
    estimatedTotalProgrammeCostInr,
    costPerEligibleEmployeeInr,
    costPerParticipatingEmployeeInr,
    averageParticipatingEmployees,
    coreServicesTotalInr,
    optionalServicesTotalInr,
    recurrenceTotals,
    categoryBreakdown,
    lineItems,
    disclaimer: PRICING_ESTIMATE_DISCLAIMER,
  };
}
