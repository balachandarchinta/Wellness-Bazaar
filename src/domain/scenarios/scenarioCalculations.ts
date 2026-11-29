import {
  EXISTING_PROGRAMME_OPTIONS,
  INITIAL_ASSESSMENT_DATA,
  PROGRAMME_DURATION_OPTIONS,
  WELLNESS_OBJECTIVE_OPTIONS,
} from '../../data/assessment';
import {
  FAMILY_COVERAGE_OPTIONS,
  OPD_REQUIREMENT_OPTIONS,
  OPD_SETTLEMENT_OPTIONS,
  PREVENTIVE_DELIVERY_OPTIONS,
  PREVENTIVE_SCREENING_OPTIONS,
  SCENARIO_BUDGET_MODE_OPTIONS,
} from '../../data/scenarios';
import type { ProgrammeDuration } from '../../types/assessment';
import type {
  BudgetLedScenarioInput,
  ExistingProgrammeScenarioInput,
  OpdLedScenarioInput,
  PreventiveHealthScenarioInput,
  ScenarioBudgetMode,
  ScenarioCalculationStep,
  ScenarioFindingGroup,
  ScenarioMetric,
  ScenarioOutput,
} from '../../types/scenario';
import {
  analyseExistingProgrammeContext,
  analyseProgrammeCoverage,
} from '../analysis/gapAnalysis';
import { findOptionLabel } from '../assessmentValidation';
import { sanitizeText } from '../inputValidation';

interface BudgetCalculationResult {
  readonly budgetModeLabel: string;
  readonly perEmployeeLabel: string;
  readonly totalBudgetLabel: string;
  readonly proratedWindowLabel: string | null;
  readonly calculationSteps: readonly ScenarioCalculationStep[];
  readonly hasNumericBudget: boolean;
}

const DURATION_MONTHS: Record<ProgrammeDuration, number | null> = {
  '3_months': 3,
  '6_months': 6,
  '9_months': 9,
  '12_months': 12,
  flexible: null,
};

function formatInr(amount: number): string {
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(amount))}`;
}

export function computeBudgetBreakdown(
  employeeCount: number,
  budgetMode: ScenarioBudgetMode,
  rawBudgetInr: string,
  duration: ProgrammeDuration,
): BudgetCalculationResult {
  const budgetModeLabel = findOptionLabel(SCENARIO_BUDGET_MODE_OPTIONS, budgetMode);
  const months = DURATION_MONTHS[duration];
  const parsedAmount =
    budgetMode !== 'undecided' && rawBudgetInr.trim().length > 0
      ? Number(rawBudgetInr.trim())
      : null;

  if (parsedAmount === null || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return {
      budgetModeLabel,
      perEmployeeLabel: 'Not specified',
      totalBudgetLabel: 'Not calculated (budget not specified)',
      proratedWindowLabel: null,
      hasNumericBudget: false,
      calculationSteps: [
        {
          id: 'calc-budget-unspecified',
          label: 'Budget envelope',
          formula: 'No indicative INR budget figure provided',
          result: 'Budget boundaries remain open for exploration',
        },
      ],
    };
  }

  if (budgetMode === 'per_employee_annual') {
    const totalAnnual = employeeCount * parsedAmount;
    const steps: ScenarioCalculationStep[] = [
      {
        id: 'calc-total-annual',
        label: 'Annual total budget envelope',
        formula: `${employeeCount.toLocaleString('en-IN')} employees × ${formatInr(parsedAmount)} / employee / year`,
        result: `${formatInr(totalAnnual)} / year`,
      },
    ];

    let proratedWindowLabel: string | null = null;
    if (months !== null && months !== 12) {
      const proratedTotal = Math.round((totalAnnual * months) / 12);
      proratedWindowLabel = `${formatInr(proratedTotal)} over ${String(months)} months (linear pro-rata)`;
      steps.push({
        id: 'calc-prorated',
        label: `${String(months)}-month indicative pro-rata envelope`,
        formula: `${formatInr(totalAnnual)} × (${String(months)} / 12)`,
        result: formatInr(proratedTotal),
      });
    }

    return {
      budgetModeLabel,
      perEmployeeLabel: `${formatInr(parsedAmount)} / employee / year`,
      totalBudgetLabel: `${formatInr(totalAnnual)} / year`,
      proratedWindowLabel,
      hasNumericBudget: true,
      calculationSteps: steps,
    };
  }

  // total_programme mode
  const perEmployee = parsedAmount / employeeCount;
  const steps: ScenarioCalculationStep[] = [
    {
      id: 'calc-per-employee',
      label: 'Indicative budget per employee',
      formula: `${formatInr(parsedAmount)} ÷ ${employeeCount.toLocaleString('en-IN')} employees`,
      result: `~${formatInr(perEmployee)} / employee (rounded to nearest ₹)`,
    },
  ];

  let proratedWindowLabel: string | null = null;
  if (months !== null) {
    const monthlyRunRate = Math.round(parsedAmount / months);
    proratedWindowLabel = `~${formatInr(monthlyRunRate)} / month across ${String(months)} months`;
    steps.push({
      id: 'calc-monthly-runrate',
      label: 'Indicative monthly allocation pace',
      formula: `${formatInr(parsedAmount)} ÷ ${String(months)} months`,
      result: `~${formatInr(monthlyRunRate)} / month`,
    });
  }

  return {
    budgetModeLabel,
    perEmployeeLabel: `~${formatInr(perEmployee)} / employee`,
    totalBudgetLabel: `${formatInr(parsedAmount)} total`,
    proratedWindowLabel,
    hasNumericBudget: true,
    calculationSteps: steps,
  };
}

export function processBudgetLedScenario(input: BudgetLedScenarioInput): ScenarioOutput {
  const employeeCount = Number(input.employeeCount.trim());
  const durationLabel = findOptionLabel(
    PROGRAMME_DURATION_OPTIONS,
    input.programmeDuration,
  );
  const locationCount = input.locationCount.trim()
    ? Number(input.locationCount.trim())
    : null;
  const distribution = sanitizeText(input.workforceDistribution);
  const objectiveLabels = input.wellnessObjectives.map((id) =>
    findOptionLabel(WELLNESS_OBJECTIVE_OPTIONS, id),
  );

  const budget = computeBudgetBreakdown(
    employeeCount,
    input.budgetMode,
    input.budgetAmountInr,
    input.programmeDuration,
  );

  const headlineMetrics: ScenarioMetric[] = [
    {
      id: 'employees',
      label: 'Employee count',
      value: employeeCount.toLocaleString('en-IN'),
      note: sanitizeText(input.organisationLabel) || 'Synthetic scenario profile',
    },
    {
      id: 'budget-per-employee',
      label: 'Budget per employee',
      value: budget.perEmployeeLabel,
      note: budget.budgetModeLabel,
    },
    {
      id: 'total-budget',
      label: 'Total budget envelope',
      value: budget.totalBudgetLabel,
      ...(budget.proratedWindowLabel ? { note: budget.proratedWindowLabel } : {}),
    },
    {
      id: 'duration',
      label: 'Programme duration',
      value: durationLabel,
      ...(locationCount ? { note: `${String(locationCount)} location(s)` } : {}),
    },
  ];

  const budgetBoundaries: string[] = [];
  if (!budget.hasNumericBudget) {
    budgetBoundaries.push(
      'No numeric INR budget is entered yet; scenario outputs focus on structural planning constraints until a budget range is defined.',
    );
  } else {
    budgetBoundaries.push(
      `Envelope modelled mathematically from ${budget.budgetModeLabel.toLowerCase()} with zero assumed vendor pricing or discounts.`,
    );
    if (objectiveLabels.length > 3) {
      budgetBoundaries.push(
        `Balancing ${String(objectiveLabels.length)} objectives within a fixed envelope may require prioritising 2–3 core universal inclusions and phasing elective items.`,
      );
    } else if (objectiveLabels.length > 0) {
      budgetBoundaries.push(
        `Focused scope (${String(objectiveLabels.length)} objective(s)) makes it easier to allocate budget cleanly without diluting employee impact.`,
      );
    }
  }

  const planningConstraints: string[] = [
    `Duration (${durationLabel}) shapes rollout cadence: shorter windows favour focused launches, while 12-month horizons support quarterly engagement phases.`,
  ];
  if (locationCount && locationCount > 1) {
    planningConstraints.push(
      `Operating across ${String(locationCount)} locations requires consistent digital access and communication so regional sites participate equally.`,
    );
  }
  if (distribution) {
    planningConstraints.push(`Workforce distribution noted: ${distribution}.`);
  }

  const designConsiderations: string[] = [
    objectiveLabels.length > 0
      ? `Selected objectives to scope within budget: ${objectiveLabels.join(', ')}.`
      : 'Select 1–3 target wellness objectives to evaluate scope trade-offs against the budget envelope.',
    'Separate universal baseline benefits (broad workforce relevance) from optional elective perks so spend aligns with utilisation.',
    'Verify existing insurance and HR perks before allocating fresh budget to overlapping categories.',
  ];

  const findings: ScenarioFindingGroup[] = [
    { id: 'budget-boundaries', title: 'Budget boundaries', items: budgetBoundaries },
    {
      id: 'planning-constraints',
      title: 'Planning constraints',
      items: planningConstraints,
    },
    {
      id: 'design-considerations',
      title: 'Design considerations',
      items: designConsiderations,
    },
  ];

  const assumptions = [
    'Calculations assume uniform per-employee allocation across the stated headcount; actual tiered or cohort allocations may differ.',
    'No GST, administrative overhead, vendor pricing, or commercial discounts are modelled in Phase 5.',
    'If a non-12-month duration is chosen under annual per-employee mode, pro-rata totals are shown purely as linear mathematical guidance.',
  ];

  const clarificationsNeeded: string[] = [];
  if (!budget.hasNumericBudget) {
    clarificationsNeeded.push(
      'Confirm an indicative INR budget per employee or total programme ceiling with finance.',
    );
  }
  if (objectiveLabels.length === 0) {
    clarificationsNeeded.push(
      'Identify which wellness objectives should receive primary budget weight.',
    );
  }
  if (!locationCount) {
    clarificationsNeeded.push(
      'Confirm location count to account for multi-site delivery logistics.',
    );
  }

  const limitations = [
    'This scenario performs deterministic mathematical budget boundary framing only—it does not generate quotations, vendor pricing, or product recommendations.',
    'Synthetic sample figures are fictitious and do not reflect live market rates or actual employee health outcomes.',
  ];

  return {
    scenarioId: 'budget_led',
    headlineMetrics,
    calculationSteps: budget.calculationSteps,
    findings,
    assumptions,
    clarificationsNeeded,
    limitations,
  };
}

export function processExistingProgrammeScenario(
  input: ExistingProgrammeScenarioInput,
): ScenarioOutput {
  const employeeCount = Number(input.employeeCount.trim());
  const durationLabel = findOptionLabel(
    PROGRAMME_DURATION_OPTIONS,
    input.programmeDuration,
  );
  const distribution = sanitizeText(input.workforceDistribution);
  const description = sanitizeText(input.existingProgrammeDescription);

  const budget = computeBudgetBreakdown(
    employeeCount,
    input.budgetMode,
    input.budgetAmountInr,
    input.programmeDuration,
  );

  // Reuse Phase 4's pure, cautious gap/overlap analyser without duplicating logic or mutating assessment state
  const pseudoAssessment = {
    ...INITIAL_ASSESSMENT_DATA,
    employeeCount: input.employeeCount,
    existingProgrammes: input.existingProgrammes,
    existingProgrammeNotes: description,
    wellnessObjectives: input.wellnessObjectives,
  };
  const existingContext = analyseExistingProgrammeContext(pseudoAssessment);
  const coverageRows = analyseProgrammeCoverage(pseudoAssessment);

  const overlapItems = coverageRows
    .filter((row) => row.status === 'existing_coverage_indicated')
    .map(
      (row) =>
        `${row.objectiveLabel}: existing coverage indicated via ${row.matchedExistingProgrammes.join(', ')}. Review utilisation before adding parallel benefits.`,
    );

  const clarificationItems = coverageRows
    .filter((row) => row.status === 'requires_clarification')
    .map((row) => `${row.objectiveLabel}: ${row.explanation}`);

  const complementaryItems = coverageRows
    .filter(
      (row) => row.status === 'reported_gap' || row.status === 'coverage_not_reported',
    )
    .map(
      (row) =>
        `${row.objectiveLabel} (${row.statusLabel}): potential complementary focus area pending verification that no unlisted internal benefit exists.`,
    );

  const existingLabels = input.existingProgrammes.map((id) =>
    findOptionLabel(EXISTING_PROGRAMME_OPTIONS, id),
  );

  const headlineMetrics: ScenarioMetric[] = [
    {
      id: 'employees',
      label: 'Employee count',
      value: employeeCount.toLocaleString('en-IN'),
      note: sanitizeText(input.organisationLabel) || 'Existing programme scenario',
    },
    {
      id: 'existing-count',
      label: 'Reported benefit categories',
      value: existingLabels.length > 0 ? String(existingLabels.length) : 'None reported',
      note:
        existingLabels.length > 0 ? existingLabels.join(', ') : 'Clarification needed',
    },
    {
      id: 'budget',
      label: 'Budget boundary',
      value: budget.totalBudgetLabel,
      note: budget.perEmployeeLabel,
    },
    {
      id: 'duration',
      label: 'Programme duration',
      value: durationLabel,
      ...(distribution ? { note: distribution } : {}),
    },
  ];

  const findings: ScenarioFindingGroup[] = [
    {
      id: 'existing-summary',
      title: 'Existing programme summary',
      items: [
        existingContext.claritySummary,
        ...(description ? [`HR description: ${description}`] : []),
      ],
    },
    {
      id: 'potential-overlap',
      title: 'Potential benefit overlap',
      items:
        overlapItems.length > 0
          ? overlapItems
          : [
              'No direct overlap detected between selected objectives and reported existing benefit categories.',
            ],
    },
    {
      id: 'complementary-considerations',
      title: 'Potential complementary programme considerations',
      items:
        complementaryItems.length > 0
          ? complementaryItems
          : [
              'All selected objectives currently map to indicated or unclear existing benefits—focus on adoption, equity across sites, and policy audit before expanding.',
            ],
    },
  ];

  const calculationSteps: ScenarioCalculationStep[] = [
    ...budget.calculationSteps,
    {
      id: 'calc-coverage-counts',
      label: 'Objective vs. reported coverage breakdown',
      formula: `${String(input.wellnessObjectives.length)} objective(s) compared against ${String(input.existingProgrammes.length)} reported benefit selection(s)`,
      result: `${String(overlapItems.length)} indicated overlap · ${String(clarificationItems.length)} require clarification · ${String(complementaryItems.length)} unreported/reported gap`,
    },
  ];

  const clarificationsNeeded = [
    ...clarificationItems,
    'Verify actual policy documents, insurer wellness riders, and current employee utilisation before retiring or duplicating any existing benefit.',
  ];

  const assumptions = [
    'An unreported benefit category is never treated as proof that the organisation lacks that benefit.',
    'Indicated overlap reflects category-level alignment only and does not evaluate vendor quality, eligibility rules, or adoption rates.',
  ];

  const limitations = [
    'No live policy or benefits workbook ingestion is connected in Phase 5; coverage depth must be confirmed internally by HR.',
    'Outputs guide structured complementarity exploration only and do not recommend specific replacement vendors.',
  ];

  return {
    scenarioId: 'existing_programme',
    headlineMetrics,
    calculationSteps,
    findings,
    assumptions,
    clarificationsNeeded,
    limitations,
  };
}

export function processOpdLedScenario(input: OpdLedScenarioInput): ScenarioOutput {
  const employeeCount = Number(input.employeeCount.trim());
  const durationLabel = findOptionLabel(
    PROGRAMME_DURATION_OPTIONS,
    input.programmeDuration,
  );
  const familyLabel = findOptionLabel(FAMILY_COVERAGE_OPTIONS, input.familyCoverage);
  const settlementLabel = findOptionLabel(
    OPD_SETTLEMENT_OPTIONS,
    input.settlementPreference,
  );

  const selectedComponents = OPD_REQUIREMENT_OPTIONS.filter(
    (option) => input.opdRequirements[option.key],
  ).map((option) => option.label);

  const budget = computeBudgetBreakdown(
    employeeCount,
    input.budgetMode,
    input.budgetAmountInr,
    input.programmeDuration,
  );

  // Indicative covered-lives planning multiplier (non-actuarial headcount reach framing only)
  const reachRange =
    input.familyCoverage === 'employee_only'
      ? { min: employeeCount, max: employeeCount, note: '1.0x employee-only reach' }
      : input.familyCoverage === 'employee_and_spouse'
        ? {
            min: Math.round(employeeCount * 1.6),
            max: Math.round(employeeCount * 2.0),
            note: 'Indicative 1.6x–2.0x reach assumption (non-actuarial)',
          }
        : input.familyCoverage === 'employee_and_family'
          ? {
              min: Math.round(employeeCount * 2.5),
              max: Math.round(employeeCount * 3.5),
              note: 'Indicative 2.5x–3.5x reach assumption (non-actuarial)',
            }
          : null;

  const reachValue = reachRange
    ? reachRange.min === reachRange.max
      ? `${reachRange.min.toLocaleString('en-IN')} lives`
      : `${reachRange.min.toLocaleString('en-IN')} – ${reachRange.max.toLocaleString('en-IN')} lives`
    : 'Pending family scope decision';

  const calculationSteps: ScenarioCalculationStep[] = [
    ...budget.calculationSteps,
    {
      id: 'calc-opd-reach',
      label: 'Indicative covered-lives reach (non-actuarial)',
      formula: reachRange
        ? `${employeeCount.toLocaleString('en-IN')} employees × ${reachRange.note}`
        : 'Family coverage mode is undecided',
      result: reachValue,
    },
    {
      id: 'calc-opd-components',
      label: 'Requested OPD components',
      formula: `${String(selectedComponents.length)} of ${String(OPD_REQUIREMENT_OPTIONS.length)} OPD categories selected`,
      result:
        selectedComponents.length > 0
          ? selectedComponents.join(', ')
          : 'No OPD components selected yet',
    },
  ];

  const headlineMetrics: ScenarioMetric[] = [
    {
      id: 'employees',
      label: 'Employee population',
      value: employeeCount.toLocaleString('en-IN'),
      note: sanitizeText(input.organisationLabel) || 'OPD-led scenario',
    },
    {
      id: 'family-reach',
      label: 'Indicative covered reach',
      value: reachValue,
      note: familyLabel,
    },
    {
      id: 'budget',
      label: 'Budget boundary',
      value: budget.totalBudgetLabel,
      note: budget.perEmployeeLabel,
    },
    {
      id: 'settlement',
      label: 'Settlement preference',
      value: settlementLabel,
      note: durationLabel,
    },
  ];

  const benefitDesign: string[] = [
    selectedComponents.length > 0
      ? `Structured OPD profile covers ${String(selectedComponents.length)} component(s): ${selectedComponents.join(', ')}.`
      : 'Select at least one OPD component (e.g. consultations or diagnostics) to shape the OPD requirement profile.',
    input.settlementPreference === 'cashless_wallet'
      ? 'Cashless wellness wallets reduce employee out-of-pocket friction and simplify tracking, but depend on network coverage across employee cities.'
      : input.settlementPreference === 'reimbursement'
        ? 'Receipt-based reimbursement offers freedom to visit any local provider, but requires clear claim rules and review workflows.'
        : input.settlementPreference === 'hybrid'
          ? 'A hybrid model pairs cashless convenience for common consultations/diagnostics with reimbursement flexibility for regional or specialist visits.'
          : 'Deciding between cashless wallet, reimbursement, or hybrid delivery will shape administration overhead and employee convenience.',
  ];

  const tradeOffs: string[] = [];
  if (
    input.familyCoverage === 'employee_and_family' ||
    input.familyCoverage === 'employee_and_spouse'
  ) {
    tradeOffs.push(
      'Extending OPD eligibility to family members broadens perceived value but spreads a fixed per-employee budget across more covered lives—often requiring clear annual family limits.',
    );
  }
  if (selectedComponents.length >= 4) {
    tradeOffs.push(
      `Including ${String(selectedComponents.length)} OPD categories (including specialist areas like dental, vision, or physiotherapy) may require sub-limits or a shared annual wallet cap to keep spend predictable.`,
    );
  }
  if (input.opdRequirements.pharmacy || input.opdRequirements.diagnostics) {
    tradeOffs.push(
      'Diagnostics and pharmacy typically drive higher routine claim frequency than consultations alone; clarify prescription and eligibility documentation rules early.',
    );
  }
  if (tradeOffs.length === 0) {
    tradeOffs.push(
      'A focused OPD core (e.g. consultations) is simpler to administer and easier to fit within tighter annual envelopes than a wide multi-category structure.',
    );
  }

  const findings: ScenarioFindingGroup[] = [
    {
      id: 'opd-profile',
      title: 'OPD benefit design considerations',
      items: benefitDesign,
    },
    { id: 'opd-tradeoffs', title: 'Potential trade-offs', items: tradeOffs },
  ];

  const clarificationsNeeded: string[] = [
    'Confirm how OPD benefits will complement existing group medical insurance (GMC) to prevent duplicate rules.',
    ...(input.familyCoverage === 'undecided'
      ? [
          'Clarify whether dependents (spouse/children/parents) should share an annual employee limit.',
        ]
      : []),
    ...(input.settlementPreference === 'undecided'
      ? [
          'Clarify HR administrative preference between cashless wallet and receipt reimbursement.',
        ]
      : []),
    'Confirm whether unused annual wallet balances expire at year-end or remain strictly within the programme period.',
  ];

  const assumptions = [
    'Covered-lives multipliers (1.6x–2.0x for spouse; 2.5x–3.5x for immediate family) are illustrative planning ranges only—not actual demographic counts or actuarial underwriting factors.',
    'This scenario does not model utilisation rates, claim ratios, or insurance premiums.',
  ];

  const limitations = [
    'No actuarial premiums, insurer underwriting, commercial pricing, or actual insurance coverage terms are calculated or implied.',
    'OPD taxability and statutory compliance considerations should be reviewed by finance/HR prior to rollout.',
  ];

  return {
    scenarioId: 'opd_led',
    headlineMetrics,
    calculationSteps,
    findings,
    assumptions,
    clarificationsNeeded,
    limitations,
  };
}

export function processPreventiveHealthScenario(
  input: PreventiveHealthScenarioInput,
): ScenarioOutput {
  const employeeCount = Number(input.employeeCount.trim());
  const durationLabel = findOptionLabel(
    PROGRAMME_DURATION_OPTIONS,
    input.programmeDuration,
  );
  const deliveryLabel = findOptionLabel(
    PREVENTIVE_DELIVERY_OPTIONS,
    input.deliveryPreference,
  );
  const locationCount = input.locationCount.trim()
    ? Number(input.locationCount.trim())
    : null;
  const distribution = sanitizeText(input.workforceDistribution);
  const segments = sanitizeText(input.workforceSegments);
  const screeningLabels = input.screeningObjectives.map((id) =>
    findOptionLabel(PREVENTIVE_SCREENING_OPTIONS, id),
  );

  const budget = computeBudgetBreakdown(
    employeeCount,
    input.budgetMode,
    input.budgetAmountInr,
    input.programmeDuration,
  );

  const calculationSteps: ScenarioCalculationStep[] = [
    ...budget.calculationSteps,
    {
      id: 'calc-screening-scope',
      label: 'Preventive screening scope',
      formula: `${String(screeningLabels.length)} screening objective(s) for ${employeeCount.toLocaleString('en-IN')} employees`,
      result:
        screeningLabels.length > 0
          ? screeningLabels.join(', ')
          : 'No screening objectives selected yet',
    },
    ...(locationCount
      ? [
          {
            id: 'calc-site-density',
            label: 'Average employees per location (indicative)',
            formula: `${employeeCount.toLocaleString('en-IN')} employees ÷ ${String(locationCount)} location(s)`,
            result: `~${Math.round(employeeCount / locationCount).toLocaleString('en-IN')} employees / site (uniform average)`,
          },
        ]
      : []),
  ];

  const headlineMetrics: ScenarioMetric[] = [
    {
      id: 'employees',
      label: 'Employee count',
      value: employeeCount.toLocaleString('en-IN'),
      note: sanitizeText(input.organisationLabel) || 'Preventive health scenario',
    },
    {
      id: 'delivery',
      label: 'Delivery model',
      value: deliveryLabel,
      ...(locationCount ? { note: `${String(locationCount)} location(s)` } : {}),
    },
    {
      id: 'budget',
      label: 'Budget boundary',
      value: budget.totalBudgetLabel,
      note: budget.perEmployeeLabel,
    },
    {
      id: 'duration',
      label: 'Programme duration',
      value: durationLabel,
      note: `${String(screeningLabels.length)} screening focus area(s)`,
    },
  ];

  const deliveryConsiderations: string[] = [];
  if (input.deliveryPreference === 'onsite_camps') {
    deliveryConsiderations.push(
      'On-site office camps can drive high visibility and convenience at larger hubs, but require dedicated rooms, fasting-slot scheduling, and an alternate option for remote/absent employees.',
    );
    if (locationCount && locationCount > 3) {
      deliveryConsiderations.push(
        `Running on-site camps across ${String(locationCount)} locations increases coordination overhead; consider a hybrid model for smaller regional branches.`,
      );
    }
  } else if (input.deliveryPreference === 'home_collection') {
    deliveryConsiderations.push(
      'Home sample collection maximises convenience for hybrid and distributed teams, though diagnostic tests requiring physical equipment still need centre visits.',
    );
  } else if (input.deliveryPreference === 'diagnostic_centres') {
    deliveryConsiderations.push(
      'Nearby diagnostic centre visits support comprehensive tests and flexible scheduling; verify geographic coverage across all employee cities.',
    );
  } else {
    deliveryConsiderations.push(
      'Hybrid delivery combines on-site or centre access for metro hubs with home collection for hybrid or regional staff, supporting equitable participation.',
    );
  }

  const workforceLocationConstraints: string[] = [
    locationCount && locationCount > 1
      ? `Multi-site footprint (${String(locationCount)} locations) requires unified booking communication and regional scheduling windows.`
      : 'Confirm whether remote or travel-heavy employees need home collection or centre vouchers outside the primary office.',
    ...(distribution ? [`Workforce distribution: ${distribution}.`] : []),
    ...(segments
      ? [
          `Supplied workforce segments: ${segments} (used strictly for delivery logistics and scheduling—never to infer health risks).`,
        ]
      : []),
  ];

  const programmeDesign: string[] = [
    screeningLabels.length > 0
      ? `Selected screening objectives: ${screeningLabels.join(', ')}.`
      : 'Select at least one preventive screening objective to establish programme scope.',
    'Pair check-up windows with clear privacy communication reassuring employees that individual screening reports remain strictly confidential.',
    'Plan post-screening awareness or optional general lifestyle follow-ups so participation translates into lasting engagement.',
  ];

  const findings: ScenarioFindingGroup[] = [
    {
      id: 'delivery-considerations',
      title: 'Delivery considerations',
      items: deliveryConsiderations,
    },
    {
      id: 'workforce-location-constraints',
      title: 'Workforce and location constraints',
      items: workforceLocationConstraints,
    },
    {
      id: 'programme-design',
      title: 'Programme design considerations',
      items: programmeDesign,
    },
  ];

  const assumptions = [
    'Average employees-per-location is a simple arithmetic average; actual site headcounts may be concentrated at headquarters.',
    'Participation rates are not fabricated; HR should plan booking windows and reminders to support voluntary uptake.',
  ];

  const clarificationsNeeded: string[] = [
    'Confirm voluntary participation expectations and booking window length (e.g. 60–90 day annual drive vs. year-round open window).',
    ...(locationCount === null
      ? [
          'Provide approximate location count to evaluate on-site vs. home-collection logistics.',
        ]
      : []),
    'Confirm whether family members or only employees are eligible for preventive screening.',
  ];

  const limitations = [
    'This scenario does not infer disease prevalence, estimate demographic health risks, or generate clinical risk scores.',
    'No lab vendor pricing, diagnostic panel quotes, or medical recommendations are produced in Phase 5.',
  ];

  return {
    scenarioId: 'preventive_health',
    headlineMetrics,
    calculationSteps,
    findings,
    assumptions,
    clarificationsNeeded,
    limitations,
  };
}
