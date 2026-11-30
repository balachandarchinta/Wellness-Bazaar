import { WELLNESS_OBJECTIVE_OPTIONS } from '../../data/assessment';
import { CATALOGUE_SERVICES } from '../../data/catalogue';
import {
  getServicePricingRule,
  PRICING_ESTIMATE_DISCLAIMER,
} from '../../data/servicePricing';
import type { AssessmentData } from '../../types/assessment';
import type { CatalogueCategoryId, CatalogueService } from '../../types/catalogue';
import type { CustomisedPackageState } from '../../types/customisation';
import type { PackagePricingSummary } from '../../types/pricing';
import type { ProgrammeRecommendation } from '../../types/recommendation';
import type {
  ConsolidatedSegmentationSummary,
  SegmentedProgrammeState,
  ServiceAllocationOrigin,
} from '../../types/segmentation';
import type {
  QuotationBenefitGroup,
  QuotationCategoryKey,
  QuotationCorporateDetails,
  QuotationInvestmentSummary,
  QuotationPresentation,
  QuotationSegmentRow,
  QuotationServiceGroup,
  QuotationServiceRow,
  QuotationSnapshot,
  QuotationSourceMode,
  QuotationValueAddedItem,
  QuotationValueProposition,
} from '../../types/quotation';
import { getDeliveryModeLabel } from '../catalogue/catalogueEngine';
import { buildPhase10SnapshotKey } from '../segmentation/tierBuilder';
import { formatDurationLabel, getCadenceLabel } from '../templates/templateEngine';

const CATEGORY_MAP: Readonly<
  Record<
    CatalogueCategoryId,
    { readonly key: QuotationCategoryKey; readonly title: string }
  >
> = {
  preventive_workplace: { key: 'preventive_health', title: 'Preventive Health' },
  primary_care: { key: 'consultation_care', title: 'Consultation & Care' },
  mental_wellness: { key: 'mental_wellbeing', title: 'Mental Wellbeing' },
  fitness: { key: 'fitness_lifestyle', title: 'Fitness & Lifestyle' },
  digital_wellness: { key: 'fitness_lifestyle', title: 'Fitness & Lifestyle' },
  nutrition_lifestyle: { key: 'nutrition', title: 'Nutrition & Lifestyle' },
  diagnostics: { key: 'opd_diagnostics', title: 'OPD & Diagnostics' },
  opd_services: { key: 'opd_diagnostics', title: 'OPD & Diagnostics' },
  chronic_care: { key: 'chronic_other', title: 'Chronic Care & Family Support' },
};

const CATEGORY_ORDER: readonly QuotationCategoryKey[] = [
  'preventive_health',
  'consultation_care',
  'mental_wellbeing',
  'fitness_lifestyle',
  'nutrition',
  'opd_diagnostics',
  'chronic_other',
];

const GROUP_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

export const WELLNESS_BAZAAR_VALUE_PROPOSITIONS: readonly QuotationValueProposition[] = [
  {
    id: 'curated-not-generic',
    heading: 'Curated Around Your Organisation',
    description:
      'Programmes are structured from your confirmed corporate assessment, workforce profile, and stated wellness objectives rather than one-size-fits-all bundles.',
  },
  {
    id: 'multi-domain-catalogue',
    heading: 'Multi-Domain Service Catalogue',
    description:
      'Combine preventive screening, primary care, mental wellbeing, OPD support, fitness, nutrition, and chronic care services within a single structured programme.',
  },
  {
    id: 'flexible-customisation',
    heading: 'Flexible Programme Customisation',
    description:
      'Tailor optional services, delivery modes, service cadence, participation assumptions, and programme duration while protecting core foundational components.',
  },
  {
    id: 'workforce-segmentation',
    heading: 'Workforce-Specific Tiers & Segmentation',
    description:
      'Allocate shared corporate-wide benefits alongside differentiated tiers and cohort-specific services for office, field, leadership, or voluntary employee groups.',
  },
  {
    id: 'transparent-costing',
    heading: 'Transparent, Explainable Indicative Costing',
    description:
      'Every illustrative estimate discloses unit rates, participation assumptions, recurring vs. one-time splits, and unpriced items clearly with zero double counting.',
  },
];

export const DEFAULT_CLOSING_STATEMENT =
  "Let's build a healthier, more engaged workforce with a structured wellness programme curated around your organisation.";

export interface QuotationBuildInput {
  readonly sourceMode: QuotationSourceMode;
  readonly assessmentData: AssessmentData;
  readonly preferredRecommendation: ProgrammeRecommendation;
  readonly phase10State: CustomisedPackageState;
  readonly phase10Pricing: PackagePricingSummary;
  readonly phase11State: SegmentedProgrammeState | null;
  readonly phase11Consolidated: ConsolidatedSegmentationSummary | null;
  readonly version: number;
  readonly generatedDateIso?: string;
  readonly catalogueServices?: readonly CatalogueService[];
}

function formatIsoDateLabel(isoDate: string): string {
  const parts = isoDate.slice(0, 10).split('-');
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!year || !month || !day) {
    return isoDate;
  }
  const dateObj = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);
}

function formatLocationLabel(assessment: AssessmentData): string {
  if (assessment.workforceDistribution.trim()) {
    return assessment.workforceDistribution.trim();
  }
  if (assessment.locationScope === 'single') {
    return 'Single location';
  }
  if (assessment.locationScope === 'multi') {
    const count = assessment.locationCount.trim();
    return count ? `Multi-location (${count} sites)` : 'Multi-location';
  }
  return 'Not specified';
}

function resolveObjectiveLabels(assessment: AssessmentData): readonly string[] {
  const map = new Map(WELLNESS_OBJECTIVE_OPTIONS.map((o) => [o.id, o.label]));
  return assessment.wellnessObjectives.flatMap((id) => {
    const label = map.get(id);
    return label ? [label] : [];
  });
}

function isValueAddedService(service: CatalogueService): boolean {
  return (
    service.serviceType === 'workplace_event' &&
    service.id === 'cat-pw-awareness-webinars'
  );
}

function buildCompactInclusionsText(
  service: CatalogueService,
  cadence: string,
  participationPercent: number,
  quantity: number,
  deliveryLabel: string,
): string {
  const parts: string[] = [];
  const rule = getServicePricingRule(service.id);

  if (service.usageFrequency) {
    parts.push(service.usageFrequency);
  }
  if (rule?.supportsQuantityConfig) {
    parts.push(`${String(quantity)} scheduled session(s)`);
  }
  if (rule?.supportsParticipationConfig && participationPercent < 100) {
    parts.push(`${String(participationPercent)}% assumed uptake`);
  }
  parts.push(`Delivery: ${deliveryLabel}`);
  if (cadence) {
    parts.push(`Cadence: ${cadence}`);
  }
  return parts.join(' · ');
}

function formatFamilyEligibility(service: CatalogueService): string {
  if (service.familyApplicability === 'employee_and_dependents') {
    return 'Employees & eligible dependents';
  }
  if (service.familyApplicability === 'optional_family_addon') {
    return 'Employees (optional family add-on)';
  }
  return 'Employees only';
}

/**
 * Deterministic fingerprint covering all upstream inputs that impact quotation
 * composition, corporate metadata, or indicative pricing.
 */
export function buildQuotationSourceFingerprint(
  sourceMode: QuotationSourceMode,
  assessmentData: AssessmentData,
  phase10State: CustomisedPackageState,
  phase11State: SegmentedProgrammeState | null,
): string {
  const corpKey = [
    assessmentData.organisationName.trim(),
    assessmentData.industry.trim(),
    assessmentData.locationScope,
    assessmentData.locationCount.trim(),
    assessmentData.workforceDistribution.trim(),
    assessmentData.wellnessObjectives.join(','),
  ].join('|');

  const phase10Key = buildPhase10SnapshotKey(phase10State);

  if (sourceMode === 'phase11_segmented' && phase11State) {
    const corpSvcKey = phase11State.corporateWideServices
      .map(
        (s) =>
          `${s.serviceId}:${s.deliveryMode}:${s.cadence}:${String(s.participationPercent)}:${String(s.quantity)}`,
      )
      .join(',');
    const tierKey = phase11State.tiers
      .map(
        (t) =>
          `${t.id}=${t.name}[${t.services
            .map(
              (s) =>
                `${s.serviceId}:${s.inclusion}:${s.deliveryMode}:${String(s.participationPercent)}:${String(s.quantity)}`,
            )
            .join(',')}]`,
      )
      .join(';');
    const segKey = phase11State.segments
      .map(
        (s) =>
          `${s.id}=${s.name}:${String(s.employeeCount)}:${s.tierId}:+${s.additionalServices
            .map(
              (a) =>
                `${a.serviceId}:${a.inclusion}:${String(a.participationPercent)}:${String(a.quantity)}`,
            )
            .join(',')}:-${s.excludedServiceIds.join(',')}`,
      )
      .join(';');
    return `phase11::${corpKey}::${phase10Key}::${corpSvcKey}::${tierKey}::${segKey}`;
  }

  return `phase10::${corpKey}::${phase10Key}`;
}

export function buildQuotationReferenceCode(
  organisationName: string,
  generatedDateIso: string,
  version: number,
): string {
  const datePart = generatedDateIso.slice(0, 10).replace(/-/g, '');
  const orgCode =
    organisationName
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 4) || 'CORP';
  return `WB-Q-${datePart}-${orgCode}-V${String(version)}`;
}

interface NormalizedServiceEntry {
  readonly service: CatalogueService;
  readonly deliveryLabel: string;
  readonly frequencyLabel: string;
  readonly typeLabel: string;
  readonly inclusionsLabel: string;
  readonly allocationScopeLabel: string;
  readonly isUnpriced: boolean;
  readonly isValueAdded: boolean;
}

function collectPhase10ServiceEntries(
  phase10State: CustomisedPackageState,
  phase10Pricing: PackagePricingSummary,
  serviceMap: ReadonlyMap<string, CatalogueService>,
): readonly NormalizedServiceEntry[] {
  const lineMap = new Map(phase10Pricing.lineItems.map((l) => [l.serviceId, l]));
  const seen = new Set<string>();
  const entries: NormalizedServiceEntry[] = [];

  for (const cfg of phase10State.services) {
    if (seen.has(cfg.serviceId)) {
      continue;
    }
    const service = serviceMap.get(cfg.serviceId);
    if (service?.status !== 'active') {
      continue;
    }
    seen.add(cfg.serviceId);

    const line = lineMap.get(cfg.serviceId);
    const deliveryLabel = getDeliveryModeLabel(cfg.deliveryMode);
    const cadenceLabel = getCadenceLabel(cfg.cadence);
    const valueAdded = isValueAddedService(service);
    const typeLabel = valueAdded ? 'Value-Added' : cfg.isMandatory ? 'Core' : 'Optional';

    entries.push({
      service,
      deliveryLabel,
      frequencyLabel: service.usageFrequency || cadenceLabel,
      typeLabel,
      inclusionsLabel: buildCompactInclusionsText(
        service,
        cadenceLabel,
        cfg.participationPercent,
        cfg.quantity,
        deliveryLabel,
      ),
      allocationScopeLabel: `All ${phase10State.eligibleEmployeeCount.toLocaleString('en-IN')} eligible employees`,
      isUnpriced: line?.pricingStatus === 'unpriced',
      isValueAdded: valueAdded,
    });
  }

  return entries;
}

function summarizeSegmentedScope(
  serviceId: string,
  origins: readonly ServiceAllocationOrigin[],
  coveredEmployees: number,
  phase11State: SegmentedProgrammeState,
  phase11Consolidated: ConsolidatedSegmentationSummary,
): { readonly typeLabel: string; readonly scopeLabel: string } {
  const tierNamesWithService = phase11State.tiers
    .filter((t) => t.services.some((s) => s.serviceId === serviceId))
    .map((t) => t.name);

  const segmentNamesWithService = phase11State.segments
    .filter((seg) => seg.additionalServices.some((a) => a.serviceId === serviceId))
    .map((seg) => seg.name);

  const excludingSegments = phase11State.segments
    .filter((seg) => seg.excludedServiceIds.includes(serviceId))
    .map((seg) => seg.name);

  if (origins.includes('corporate_wide')) {
    const scopeLabel =
      excludingSegments.length > 0
        ? `Corporate-Wide (${coveredEmployees.toLocaleString('en-IN')} emp; excl. ${excludingSegments.join(', ')})`
        : `Corporate-Wide (${coveredEmployees.toLocaleString('en-IN')} of ${phase11Consolidated.corporateWorkforceCount.toLocaleString('en-IN')} emp)`;
    return { typeLabel: 'Corporate-Wide', scopeLabel };
  }

  if (origins.includes('tier_included') || origins.includes('tier_optional')) {
    const isOpt = origins.includes('tier_optional') && !origins.includes('tier_included');
    const tierPart =
      tierNamesWithService.length > 0
        ? `Tier: ${tierNamesWithService.join(', ')}`
        : 'Assigned tiers';
    return {
      typeLabel: isOpt ? 'Tier Optional' : 'Tier Included',
      scopeLabel: `${tierPart} (${coveredEmployees.toLocaleString('en-IN')} emp)`,
    };
  }

  const isSegOpt =
    origins.includes('segment_optional') && !origins.includes('segment_specific');
  const segPart =
    segmentNamesWithService.length > 0
      ? `Segment: ${segmentNamesWithService.join(', ')}`
      : 'Selected segment(s)';
  return {
    typeLabel: isSegOpt ? 'Segment Optional' : 'Segment Specific',
    scopeLabel: `${segPart} (${coveredEmployees.toLocaleString('en-IN')} emp)`,
  };
}

function collectPhase11ServiceEntries(
  phase11State: SegmentedProgrammeState,
  phase11Consolidated: ConsolidatedSegmentationSummary,
  serviceMap: ReadonlyMap<string, CatalogueService>,
): readonly NormalizedServiceEntry[] {
  const entries: NormalizedServiceEntry[] = [];

  for (const contrib of phase11Consolidated.serviceContributions) {
    const service = serviceMap.get(contrib.serviceId);
    if (service?.status !== 'active') {
      continue;
    }

    // Locate representative config (corporate-wide -> tier -> segment) without duplicating rows
    const corpCfg = phase11State.corporateWideServices.find(
      (c) => c.serviceId === contrib.serviceId,
    );
    const tierCfg = phase11State.tiers
      .flatMap((t) => t.services)
      .find((s) => s.serviceId === contrib.serviceId);
    const segCfg = phase11State.segments
      .flatMap((s) => s.additionalServices)
      .find((a) => a.serviceId === contrib.serviceId);

    const deliveryMode =
      corpCfg?.deliveryMode ??
      tierCfg?.deliveryMode ??
      segCfg?.deliveryMode ??
      service.deliveryModes[0] ??
      'digital';
    const cadence =
      corpCfg?.cadence ?? tierCfg?.cadence ?? segCfg?.cadence ?? 'continuous';
    const participation =
      corpCfg?.participationPercent ??
      tierCfg?.participationPercent ??
      segCfg?.participationPercent ??
      100;
    const quantity = corpCfg?.quantity ?? tierCfg?.quantity ?? segCfg?.quantity ?? 1;

    const deliveryLabel = getDeliveryModeLabel(deliveryMode);
    const cadenceLabel = getCadenceLabel(cadence);
    const valueAdded = isValueAddedService(service);
    const { typeLabel, scopeLabel } = summarizeSegmentedScope(
      contrib.serviceId,
      contrib.origins,
      contrib.coveredEmployeeCount,
      phase11State,
      phase11Consolidated,
    );

    entries.push({
      service,
      deliveryLabel,
      frequencyLabel: service.usageFrequency || cadenceLabel,
      typeLabel: valueAdded ? `Value-Added · ${typeLabel}` : typeLabel,
      inclusionsLabel: buildCompactInclusionsText(
        service,
        cadenceLabel,
        participation,
        quantity,
        deliveryLabel,
      ),
      allocationScopeLabel: scopeLabel,
      isUnpriced: contrib.pricingStatus === 'unpriced',
      isValueAdded: valueAdded,
    });
  }

  return entries;
}

/**
 * Pure, deterministic Phase 12 Quotation Snapshot & Default Presentation builder.
 * Reuses Phase 10 / Phase 11 pricing totals directly without reimplementing formulas.
 */
export function buildQuotationSnapshot(input: QuotationBuildInput): {
  readonly snapshot: QuotationSnapshot;
  readonly defaultPresentation: QuotationPresentation;
} {
  const {
    assessmentData,
    preferredRecommendation,
    phase10State,
    phase10Pricing,
    phase11State,
    phase11Consolidated,
    version,
  } = input;
  const catalogueServices = input.catalogueServices ?? CATALOGUE_SERVICES;
  const serviceMap = new Map(catalogueServices.map((s) => [s.id, s]));

  const effectiveSourceMode: QuotationSourceMode =
    input.sourceMode === 'phase11_segmented' && phase11State && phase11Consolidated
      ? 'phase11_segmented'
      : 'phase10_customised';

  const generatedDateIso =
    input.generatedDateIso ?? new Date().toISOString().slice(0, 10);
  const generatedDateLabel = formatIsoDateLabel(generatedDateIso);
  const orgName = assessmentData.organisationName.trim() || 'Corporate Organisation';
  const referenceCode = buildQuotationReferenceCode(orgName, generatedDateIso, version);
  const sourceFingerprint = buildQuotationSourceFingerprint(
    effectiveSourceMode,
    assessmentData,
    phase10State,
    phase11State,
  );

  const durationMonths =
    effectiveSourceMode === 'phase11_segmented' && phase11State
      ? phase11State.durationMonths
      : phase10State.durationMonths;
  const durationLabel = formatDurationLabel(durationMonths);

  const totalEmployeeCount =
    effectiveSourceMode === 'phase11_segmented' && phase11Consolidated
      ? phase11Consolidated.corporateWorkforceCount
      : phase10State.eligibleEmployeeCount;
  const coveredEmployeeCount =
    effectiveSourceMode === 'phase11_segmented' && phase11Consolidated
      ? phase11Consolidated.allocatedEmployeeCount
      : phase10State.eligibleEmployeeCount;
  const unallocatedEmployeeCount =
    effectiveSourceMode === 'phase11_segmented' && phase11Consolidated
      ? phase11Consolidated.unallocatedEmployeeCount
      : 0;

  const objectiveLabels = resolveObjectiveLabels(assessmentData);
  const locationLabel = formatLocationLabel(assessmentData);

  const corporate: QuotationCorporateDetails = {
    organisationName: orgName,
    industry: assessmentData.industry.trim(),
    locationLabel,
    totalEmployeeCount,
    coveredEmployeeCount,
    unallocatedEmployeeCount,
    durationMonths,
    durationLabel,
    packageName: preferredRecommendation.templateName,
    programmeTypeLabel:
      effectiveSourceMode === 'phase11_segmented'
        ? `${preferredRecommendation.templateName} (Segmented & Tiered)`
        : `${preferredRecommendation.templateName} (Customised Corporate Package)`,
    objectiveLabels,
  };

  // Collect normalized service entries (deduplicated, grounded strictly in actual config)
  const rawEntries =
    effectiveSourceMode === 'phase11_segmented' && phase11State && phase11Consolidated
      ? collectPhase11ServiceEntries(phase11State, phase11Consolidated, serviceMap)
      : collectPhase10ServiceEntries(phase10State, phase10Pricing, serviceMap);

  const mainEntries = rawEntries.filter((e) => !e.isValueAdded);
  const valueAddedEntries = rawEntries.filter((e) => e.isValueAdded);

  // Build Page 1 Key Wellness Benefits (grouped, concise, only configured categories)
  const benefitBuckets = new Map<
    QuotationCategoryKey,
    {
      title: string;
      items: {
        serviceId: string;
        name: string;
        shortSummary: string;
        allocationTag: string;
      }[];
    }
  >();

  for (const entry of rawEntries) {
    const mapped = CATEGORY_MAP[entry.service.categoryId];
    const existing = benefitBuckets.get(mapped.key) ?? {
      title: mapped.title,
      items: [],
    };
    existing.items.push({
      serviceId: entry.service.id,
      name: entry.service.name,
      shortSummary: entry.service.shortDescription,
      allocationTag: entry.typeLabel,
    });
    benefitBuckets.set(mapped.key, existing);
  }

  const benefitGroups: QuotationBenefitGroup[] = CATEGORY_ORDER.flatMap((key) => {
    const bucket = benefitBuckets.get(key);
    if (!bucket || bucket.items.length === 0) {
      return [];
    }
    return [{ key, title: bucket.title, items: bucket.items }];
  });

  // Build Page 2 Main Table Groups (A., B., C., ...)
  const tableBuckets = new Map<
    QuotationCategoryKey,
    { title: string; entries: NormalizedServiceEntry[] }
  >();

  for (const entry of mainEntries) {
    const mapped = CATEGORY_MAP[entry.service.categoryId];
    const existing = tableBuckets.get(mapped.key) ?? {
      title: mapped.title,
      entries: [],
    };
    existing.entries.push(entry);
    tableBuckets.set(mapped.key, existing);
  }

  let runningSerial = 0;
  const serviceGroups: QuotationServiceGroup[] = [];
  let groupIndex = 0;

  for (const key of CATEGORY_ORDER) {
    const bucket = tableBuckets.get(key);
    if (!bucket || bucket.entries.length === 0) {
      continue;
    }
    const groupCode = GROUP_LETTERS[groupIndex] ?? String(groupIndex + 1);
    groupIndex += 1;

    const rows: QuotationServiceRow[] = bucket.entries.map((entry) => {
      runningSerial += 1;
      return {
        serialNumber: runningSerial,
        serviceId: entry.service.id,
        serviceName: entry.service.name,
        coverageDetails: entry.service.coverageDetails,
        deliveryLabel: entry.deliveryLabel,
        frequencyLabel: entry.frequencyLabel,
        eligibilityNote: formatFamilyEligibility(entry.service),
        typeLabel: entry.typeLabel,
        inclusionsLabel: entry.inclusionsLabel,
        allocationScopeLabel: entry.allocationScopeLabel,
        isUnpriced: entry.isUnpriced,
      };
    });

    serviceGroups.push({
      groupCode,
      key,
      title: bucket.title,
      rows,
    });
  }

  // Value-Added Services (ONLY when actually present in configured package)
  const valueAddedServices: QuotationValueAddedItem[] = valueAddedEntries.map(
    (entry, idx) => ({
      serialNumber: idx + 1,
      serviceId: entry.service.id,
      serviceName: entry.service.name,
      coverageDetails: entry.service.coverageDetails,
      frequencyLabel: entry.frequencyLabel,
      allocationScopeLabel: entry.allocationScopeLabel,
      isUnpriced: entry.isUnpriced,
    }),
  );

  // Compact Segment Summary (ONLY when Phase 11 segmentation is active)
  const segmentBreakdown: QuotationSegmentRow[] =
    effectiveSourceMode === 'phase11_segmented' && phase11Consolidated
      ? phase11Consolidated.segmentSummaries.map((seg) => ({
          segmentId: seg.segmentId,
          segmentName: seg.segmentName,
          tierName: seg.tierName,
          employeeCount: seg.employeeCount,
          sharePercent: seg.shareOfWorkforcePercent,
          effectiveCostInr: seg.totalEffectiveCostInr,
          costPerEmployeeInr: seg.effectiveCostPerEmployeeInr,
        }))
      : [];

  // Reused Pricing Summary (NEVER reimplemented)
  const investment: QuotationInvestmentSummary =
    effectiveSourceMode === 'phase11_segmented' && phase11Consolidated
      ? {
          totalIndicativeCostInr: phase11Consolidated.consolidatedTotalCostInr,
          monthlyEstimateInr: phase11Consolidated.estimatedMonthlyCostInr,
          annualisedEstimateInr: phase11Consolidated.estimatedAnnualCostInr,
          costPerCoveredEmployeeInr: phase11Consolidated.costPerAllocatedEmployeeInr,
          coveredEmployeeCount: phase11Consolidated.allocatedEmployeeCount,
          totalWorkforceCount: phase11Consolidated.corporateWorkforceCount,
          costPerParticipatingEmployeeInr:
            phase11Consolidated.costPerParticipatingEmployeeInr,
          averageParticipatingEmployees:
            phase11Consolidated.averageParticipatingEmployees,
          durationMonths,
          durationLabel,
          isEstimateComplete: phase11Consolidated.isEstimateComplete,
          pricedServiceCount: phase11Consolidated.pricedServiceCount,
          unpricedServiceCount: phase11Consolidated.unpricedServiceCount,
          unpricedServiceNames: phase11Consolidated.unpricedServiceNames,
          layerBreakdown: {
            corporateWideCostInr: phase11Consolidated.corporateWideCostInr,
            tierSpecificCostInr: phase11Consolidated.tierSpecificCostInr,
            segmentSpecificCostInr: phase11Consolidated.segmentSpecificCostInr,
          },
          disclaimer: PRICING_ESTIMATE_DISCLAIMER,
        }
      : {
          totalIndicativeCostInr: phase10Pricing.estimatedTotalProgrammeCostInr,
          monthlyEstimateInr: phase10Pricing.estimatedMonthlyCostInr,
          annualisedEstimateInr: phase10Pricing.estimatedAnnualCostInr,
          costPerCoveredEmployeeInr: phase10Pricing.costPerEligibleEmployeeInr,
          coveredEmployeeCount: phase10Pricing.eligibleEmployeeCount,
          totalWorkforceCount: phase10Pricing.eligibleEmployeeCount,
          costPerParticipatingEmployeeInr: phase10Pricing.costPerParticipatingEmployeeInr,
          averageParticipatingEmployees: phase10Pricing.averageParticipatingEmployees,
          durationMonths,
          durationLabel,
          isEstimateComplete: phase10Pricing.isEstimateComplete,
          pricedServiceCount: phase10Pricing.pricedServiceCount,
          unpricedServiceCount: phase10Pricing.unpricedServiceCount,
          unpricedServiceNames: phase10Pricing.unpricedServiceNames,
          disclaimer: PRICING_ESTIMATE_DISCLAIMER,
        };

  // Concise, package-relevant Assumptions
  const defaultAssumptions: string[] = [
    `Covered workforce: ${coveredEmployeeCount.toLocaleString('en-IN')} employee(s) over a ${durationLabel.toLowerCase()} programme term.`,
  ];
  if (unallocatedEmployeeCount > 0) {
    defaultAssumptions.push(
      `${unallocatedEmployeeCount.toLocaleString('en-IN')} of ${totalEmployeeCount.toLocaleString('en-IN')} corporate employees are unallocated and excluded from coverage and pricing.`,
    );
  }
  if (investment.averageParticipatingEmployees !== null) {
    defaultAssumptions.push(
      `Voluntary and utilisation-based services use illustrative participation assumptions (~${investment.averageParticipatingEmployees.toLocaleString('en-IN')} average participating employees across applicable services).`,
    );
  }
  defaultAssumptions.push(
    'Delivery modes (digital, hybrid, home collection, in-clinic, or on-site) depend on city/pin-code serviceability confirmed during onboarding.',
  );
  defaultAssumptions.push(
    'All figures are illustrative INR planning estimates derived from indicative midpoints and are not confirmed vendor quotations.',
  );

  // Compact, package-relevant Exclusions
  const defaultExclusions: string[] = [
    'Applicable taxes (including GST), administrative fees, and payment-gateway charges are excluded.',
  ];
  if (investment.unpricedServiceCount > 0) {
    defaultExclusions.push(
      `Unpriced services excluded from numeric total pending provider scoping: ${investment.unpricedServiceNames.join(', ')}.`,
    );
  }
  defaultExclusions.push(
    'Services, specialist consultations, diagnostics, or family add-ons outside the listed package inclusions.',
  );
  defaultExclusions.push(
    'Final service SLAs, clinical test menus, and commercial rates remain subject to vendor confirmation.',
  );

  // Concise personalised Programme Summary
  const objectivesSnippet =
    objectiveLabels.length > 0
      ? ` focused on ${objectiveLabels.slice(0, 3).join(', ').toLowerCase()}`
      : '';
  const scopeSnippet =
    effectiveSourceMode === 'phase11_segmented' && segmentBreakdown.length > 0
      ? `structured across ${String(segmentBreakdown.length)} workforce segment(s) covering ${coveredEmployeeCount.toLocaleString('en-IN')} employees`
      : `covering ${coveredEmployeeCount.toLocaleString('en-IN')} eligible employees`;

  const executiveSummary = `A ${durationLabel.toLowerCase()} corporate wellness programme curated for ${orgName}${objectivesSnippet}, ${scopeSnippet}. The package brings together ${String(rawEntries.length)} selected wellness service(s) across ${String(benefitGroups.length)} benefit domain(s) based on ${preferredRecommendation.templateName}.`;

  const snapshot: QuotationSnapshot = {
    referenceCode,
    version,
    generatedDateIso,
    generatedDateLabel,
    sourceMode: effectiveSourceMode,
    sourceFingerprint,
    corporate,
    benefitGroups,
    serviceGroups,
    valueAddedServices,
    segmentBreakdown,
    investment,
    defaultExecutiveSummary: executiveSummary,
    defaultAssumptions,
    defaultExclusions,
    valuePropositions: WELLNESS_BAZAAR_VALUE_PROPOSITIONS,
  };

  const defaultPresentation: QuotationPresentation = {
    programmeTitle: `${preferredRecommendation.templateName} — Indicative Corporate Proposal`,
    executiveSummary,
    organisationDisplayName: orgName,
    industryDisplay: assessmentData.industry.trim(),
    locationDisplay: locationLabel,
    closingStatement: DEFAULT_CLOSING_STATEMENT,
    assumptions: defaultAssumptions,
    exclusions: defaultExclusions,
    notes: '',
  };

  return { snapshot, defaultPresentation };
}
