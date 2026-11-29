import type { LabeledOption } from '../types/assessment';
import type {
  ProgrammeDurationMonths,
  ProgrammeTemplate,
  ProgrammeType,
  ScheduleCadence,
  TemplateCategoryDefinition,
  TemplateFilterState,
} from '../types/programmeTemplate';

export const TEMPLATE_DATA_DISCLAIMER =
  'All wellness programme templates, component cadences, and rollout milestones are illustrative structural models built from the sample catalogue. They are not automated recommendations, clinical care pathways, contractual packages, or vendor quotations.';

export const INITIAL_TEMPLATE_FILTERS: TemplateFilterState = {
  searchQuery: '',
  categoryId: 'all',
  durationMonths: 'all',
  deliveryMode: 'all',
};

export const DURATION_MONTH_OPTIONS: readonly LabeledOption<`${ProgrammeDurationMonths}`>[] =
  [
    { id: '3', label: '3 months' },
    { id: '6', label: '6 months' },
    { id: '9', label: '9 months' },
    { id: '12', label: '12 months' },
  ];

export const PROGRAMME_TYPE_OPTIONS: readonly LabeledOption<ProgrammeType>[] = [
  { id: 'foundational', label: 'Foundational Programme' },
  { id: 'comprehensive', label: 'Comprehensive Programme' },
  { id: 'focused', label: 'Focused Initiative' },
  { id: 'modular', label: 'Modular Access Programme' },
];

export const CADENCE_OPTIONS: readonly LabeledOption<ScheduleCadence>[] = [
  { id: 'continuous', label: 'Continuous access' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'quarterly', label: 'Quarterly' },
  { id: 'one_time', label: 'One-time cycle' },
  { id: 'event_based', label: 'Event-based' },
  { id: 'custom', label: 'Custom cadence' },
];

export const TEMPLATE_CATEGORIES: readonly TemplateCategoryDefinition[] = [
  {
    id: 'preventive_health',
    name: 'Preventive Health',
    shortName: 'Preventive Health',
    description:
      'Structured annual screening, workplace camps, and preventive education templates.',
  },
  {
    id: 'everyday_wellness',
    name: 'Everyday Wellness',
    shortName: 'Everyday Wellness',
    description:
      'Balanced multi-pillar programmes combining everyday primary care, movement, nutrition, and mindfulness.',
  },
  {
    id: 'mental_wellness',
    name: 'Mental Wellness',
    shortName: 'Mental Wellness',
    description:
      'Confidential emotional support, manager workshops, and daily stress-resilience structures.',
  },
  {
    id: 'opd_access',
    name: 'OPD Access',
    shortName: 'OPD Access',
    description:
      'Outpatient healthcare templates structured around doctor consultations, diagnostics, and OPD benefits.',
  },
  {
    id: 'fitness_lifestyle',
    name: 'Fitness & Lifestyle',
    shortName: 'Fitness & Lifestyle',
    description:
      'Activity, nutrition coaching, and habit-building programme structures for sustained engagement.',
  },
  {
    id: 'chronic_care_support',
    name: 'Chronic Care Support',
    shortName: 'Chronic Care',
    description:
      'Voluntary, confidential ongoing support templates for chronic conditions and senior parent navigation.',
  },
];

export const PROGRAMME_TEMPLATES: readonly ProgrammeTemplate[] = [
  // A. Preventive Health Programme
  {
    id: 'tpl-preventive-health',
    name: 'Preventive Health Programme',
    categoryId: 'preventive_health',
    programmeType: 'foundational',
    shortDescription:
      'Annual screening-led corporate wellness structure pairing voluntary health check-ups with follow-up doctor access and year-round awareness.',
    detailedDescription:
      'Structures a full-year preventive rhythm starting with voluntary baseline check-ups and optional office camps, supported by virtual physician follow-ups for report questions and quarterly preventive webinars across all locations.',
    objectives: [
      'Encourage voluntary annual preventive screening participation',
      'Provide confidential post-screening doctor follow-up access',
      'Maintain year-round preventive health awareness across sites',
    ],
    tags: [
      'preventive',
      'health checkup',
      'screening',
      'webinars',
      'health camp',
      'annual drive',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 12,
    supportedDurations: [6, 12],
    targetWorkforce:
      'Broad corporate workforces across single-site offices, multi-city branches, and hybrid teams',
    applicableWorkforceSegments: [
      'All full-time employees',
      'Multi-site and remote employees (via home collection / digital access)',
    ],
    familyApplicability: 'optional_family_addon',
    deliveryModes: ['home_collection', 'in_clinic', 'onsite', 'digital', 'hybrid'],
    locationApplicability: 'multi_city_network',
    eligibilitySummary:
      'Voluntary participation for active employees; optional subsidised screening add-ons for dependents.',
    components: [
      {
        id: 'ph-annual-checkup',
        catalogueServiceId: 'cat-diag-annual-checkup',
        componentRole: 'Anchor Preventive Screening',
        inclusionTier: 'core',
        componentDescription:
          'Establishes the primary voluntary health check-up window during the opening quarter via home sample collection or partner centres.',
        quantityOrFrequency: '1 screening voucher per employee per cycle',
        startMonth: 1,
        endMonth: 3,
        cadence: 'one_time',
        inclusionRule: 'Core baseline screening component across all locations',
        applicableAudience: 'All active employees',
        configurableParameters: ['Screening window length', 'Dependent voucher option'],
      },
      {
        id: 'ph-gp-followup',
        catalogueServiceId: 'cat-pc-gp-teleconsult',
        componentRole: 'Post-Screening Follow-Up Access',
        inclusionTier: 'core',
        componentDescription:
          'Gives employees convenient virtual GP access to discuss general report questions and preventive next steps.',
        quantityOrFrequency: 'Continuous access across programme cycle',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        dependsOnComponentIds: ['ph-annual-checkup'],
        inclusionRule:
          'Provides confidential clinical follow-up without employer visibility',
        applicableAudience: 'All active employees and eligible dependents',
        configurableParameters: ['Family access tier'],
      },
      {
        id: 'ph-awareness-webinars',
        catalogueServiceId: 'cat-pw-awareness-webinars',
        componentRole: 'Quarterly Preventive Education',
        inclusionTier: 'core',
        componentDescription:
          'Sustains preventive awareness through quarterly live expert webinars and monthly HR communication toolkits.',
        quantityOrFrequency: '4 quarterly webinars + monthly digital posters',
        startMonth: 1,
        endMonth: 12,
        cadence: 'quarterly',
        applicableAudience: 'All employees across head office and remote locations',
        configurableParameters: ['Webinar topics', 'Regional language sessions'],
      },
      {
        id: 'ph-onsite-camp',
        catalogueServiceId: 'cat-pw-onsite-health-camp',
        componentRole: 'On-Site Office Health Drive',
        inclusionTier: 'optional',
        componentDescription:
          'Adds a visible on-site screening and vitals booth event at major office or plant hubs.',
        quantityOrFrequency: '1 event per major office hub',
        startMonth: 2,
        endMonth: 4,
        cadence: 'event_based',
        inclusionRule: 'Recommended only for hubs with sufficient on-site headcount',
        applicableAudience: 'On-site employees at participating facilities',
        configurableParameters: [
          'Participating office hubs',
          'Optional vision/dental booth',
        ],
      },
      {
        id: 'ph-centre-screening',
        catalogueServiceId: 'cat-diag-centre-screening',
        componentRole: 'Comprehensive Centre Screening Upgrade',
        inclusionTier: 'optional',
        componentDescription:
          'Optional diagnostic-centre screening tier for cohorts requiring equipment-based preventive checks.',
        quantityOrFrequency: '1 diagnostic centre visit per eligible participant',
        startMonth: 1,
        endMonth: 6,
        cadence: 'one_time',
        applicableAudience: 'Eligible employee cohorts in Metro and Tier-1 cities',
        configurableParameters: ['Eligibility cohort criteria'],
      },
      {
        id: 'ph-vaccination-drive',
        catalogueServiceId: 'cat-opd-vaccination',
        componentRole: 'Seasonal Immunisation Drive',
        inclusionTier: 'optional',
        componentDescription:
          'Optional voluntary seasonal flu vaccination campaign scheduled ahead of peak seasonal months.',
        quantityOrFrequency: '1 voluntary seasonal drive',
        startMonth: 7,
        endMonth: 9,
        cadence: 'event_based',
        applicableAudience: 'Voluntarily participating employees',
        configurableParameters: ['Clinic voucher vs. office drive mix'],
      },
    ],
    milestones: [
      {
        id: 'ph-m1',
        month: 1,
        title: 'Programme Launch & Screening Booking Opens',
        description:
          'HR launches communication kit; employees book home collection or diagnostic centre slots.',
      },
      {
        id: 'ph-m3',
        month: 3,
        title: 'Primary Screening Window Wrap-Up',
        description:
          'Reminder campaign concludes Q1 check-up drive; virtual GP follow-ups remain open.',
      },
      {
        id: 'ph-m6',
        month: 6,
        title: 'Mid-Year Preventive Awareness Review',
        description:
          'Q2 awareness webinar delivered and anonymised participation summary shared with HR.',
      },
      {
        id: 'ph-m12',
        month: 12,
        title: 'Annual Cycle Review',
        description:
          'Final quarterly awareness session and programme engagement review for next year planning.',
      },
    ],
    limitations: [
      'Individual screening reports remain strictly confidential and are never accessible to HR.',
      'Physical on-site camps and centre upgrades depend on site headcount and city network availability.',
      'Does not infer workforce disease prevalence or clinical risk scores.',
    ],
  },

  // B. Everyday Wellness Programme
  {
    id: 'tpl-everyday-wellness',
    name: 'Everyday Wellness Programme',
    categoryId: 'everyday_wellness',
    programmeType: 'comprehensive',
    shortDescription:
      'All-round digital-first corporate wellness structure combining GP access, guided fitness, nutrition coaching, meditation, and daily habit engagement.',
    detailedDescription:
      'Designed for broad, continuous workforce engagement across distributed and hybrid teams. Pairs everyday virtual primary care with accessible digital fitness, quarterly nutrition guidance, mindfulness, and company-wide habit challenges.',
    objectives: [
      'Deliver equitable year-round wellness access across remote and office teams',
      'Combine everyday primary healthcare with preventive lifestyle habits',
      'Sustain voluntary participation through seasonal habit challenges',
    ],
    tags: [
      'everyday wellness',
      'holistic',
      'gp',
      'fitness',
      'nutrition',
      'meditation',
      'habits',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 12,
    supportedDurations: [6, 9, 12],
    targetWorkforce: 'Desk-based, hybrid, remote, and multi-location corporate teams',
    applicableWorkforceSegments: [
      'All active employees regardless of city tier',
      'Immediate family members (where applicable per service)',
    ],
    familyApplicability: 'employee_and_dependents',
    deliveryModes: ['digital', 'hybrid'],
    locationApplicability: 'pan_india_digital',
    eligibilitySummary:
      'Universal digital access for all active employees; dependent access applies to eligible services.',
    components: [
      {
        id: 'ew-gp-access',
        catalogueServiceId: 'cat-pc-gp-teleconsult',
        componentRole: 'Everyday Primary Care Access',
        inclusionTier: 'core',
        componentDescription:
          'Provides continuous 24/7 virtual GP consultations as the accessible healthcare anchor of the programme.',
        quantityOrFrequency: 'Continuous fair-use access throughout cycle',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All employees and eligible dependents',
        configurableParameters: ['Dependent inclusion scope'],
      },
      {
        id: 'ew-digital-fitness',
        catalogueServiceId: 'cat-fit-digital-workouts',
        componentRole: 'Accessible Movement & Workouts',
        inclusionTier: 'core',
        componentDescription:
          'Delivers live and on-demand workouts and short desk-stretch routines suitable for any location.',
        quantityOrFrequency: 'Unlimited live & on-demand digital access',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All employees and optional household members',
        configurableParameters: ['Live class time-slot schedule'],
      },
      {
        id: 'ew-nutrition',
        catalogueServiceId: 'cat-nl-nutrition-coaching',
        componentRole: 'Nutrition & Meal Habit Guidance',
        inclusionTier: 'core',
        componentDescription:
          'Scheduled 1:1 dietitian consultations supporting practical everyday nutrition habits.',
        quantityOrFrequency: 'Quarterly consultation touchpoints',
        startMonth: 1,
        endMonth: 12,
        cadence: 'quarterly',
        applicableAudience: 'Voluntarily participating employees',
        configurableParameters: ['Quarterly vs. monthly consultation quota'],
      },
      {
        id: 'ew-meditation',
        catalogueServiceId: 'cat-dw-meditation-sleep',
        componentRole: 'Daily Mindfulness & Sleep Support',
        inclusionTier: 'core',
        componentDescription:
          'Self-paced meditation, breathwork, and sleep audio tools for everyday mental recovery.',
        quantityOrFrequency: 'Continuous daily mobile access',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All active employees',
        configurableParameters: ['Optional family invite licence'],
      },
      {
        id: 'ew-habit-platform',
        catalogueServiceId: 'cat-dw-habit-platform',
        componentRole: 'Engagement & Habit Hub',
        inclusionTier: 'core',
        componentDescription:
          'Connects activity tracking, micro-habit programmes, and quarterly team step challenges.',
        quantityOrFrequency: 'Continuous platform + 4 quarterly challenges',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All active employees',
        configurableParameters: ['Challenge calendar', 'Team leaderboard format'],
      },
      {
        id: 'ew-eap-addon',
        catalogueServiceId: 'cat-mw-eap-counselling',
        componentRole: 'Optional Emotional Wellbeing Layer',
        inclusionTier: 'optional',
        componentDescription:
          'Extends everyday wellness with confidential 1:1 EAP counselling sessions.',
        quantityOrFrequency: 'Annual confidential session allowance',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All employees and immediate household members',
        configurableParameters: ['Annual session cap per person'],
      },
    ],
    milestones: [
      {
        id: 'ew-m1',
        month: 1,
        title: 'Platform Activation & Onboarding',
        description:
          'Employees activate digital portal, GP access, fitness library, and mindfulness app.',
      },
      {
        id: 'ew-m4',
        month: 4,
        title: 'Q2 Movement & Nutrition Challenge',
        description:
          'Voluntary company-wide step challenge paired with Q2 nutrition consultation slots.',
      },
      {
        id: 'ew-m8',
        month: 8,
        title: 'Mindfulness & Sleep Focus Month',
        description: 'Guided breathwork and sleep-hygiene habit campaign across teams.',
      },
      {
        id: 'ew-m12',
        month: 12,
        title: 'Annual Engagement Summary',
        description: 'Anonymised adoption overview to inform next-cycle priorities.',
      },
    ],
    limitations: [
      'Digital-first structure relies on personal smartphone/internet access and voluntary participation.',
      'Does not include inpatient hospitalisation, physical OPD pharmacy wallets, or diagnostic lab costs.',
    ],
  },

  // C. Mental Wellness Programme
  {
    id: 'tpl-mental-wellness',
    name: 'Mental Wellness Programme',
    categoryId: 'mental_wellness',
    programmeType: 'focused',
    shortDescription:
      'Confidential emotional wellbeing structure combining 1:1 EAP counselling, facilitated resilience workshops, and daily mindfulness support.',
    detailedDescription:
      'Addresses workplace stress, burnout prevention, and emotional resilience through three complementary layers: confidential 1:1 counselling for employees and families, facilitated team and manager workshops, and everyday self-guided mindfulness tools.',
    objectives: [
      'Provide strictly confidential 1:1 emotional support and helpline access',
      'Equip people managers and teams with practical stress-management workshops',
      'Normalise proactive daily mindfulness and rest habits',
    ],
    tags: [
      'mental wellness',
      'eap',
      'counselling',
      'stress management',
      'burnout',
      'resilience',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 12,
    supportedDurations: [3, 6, 12],
    targetWorkforce:
      'High-pressure knowledge teams, customer-facing roles, people managers, and organisation-wide workforces',
    applicableWorkforceSegments: [
      'All active employees',
      'People managers (dedicated workshop modules)',
      'Immediate family members (EAP counselling)',
    ],
    familyApplicability: 'employee_and_dependents',
    deliveryModes: ['digital', 'onsite', 'hybrid'],
    locationApplicability: 'pan_india_digital',
    eligibilitySummary:
      'Day-one confidential access for all employees and immediate dependents for counselling; workshops open organisation-wide.',
    components: [
      {
        id: 'mw-eap-core',
        catalogueServiceId: 'cat-mw-eap-counselling',
        componentRole: 'Confidential 1:1 Counselling & Helpline',
        inclusionTier: 'core',
        componentDescription:
          'Core private support channel offering scheduled counselling sessions and 24/7 intake helpline.',
        quantityOrFrequency: 'Continuous helpline + annual session cap per person',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        inclusionRule: 'Mandatory confidential core of any mental wellness rollout',
        applicableAudience: 'All employees and immediate household members',
        configurableParameters: ['Annual session allowance', 'Language preferences'],
      },
      {
        id: 'mw-resilience-workshops',
        catalogueServiceId: 'cat-mw-resilience-sessions',
        componentRole: 'Facilitated Team & Manager Sessions',
        inclusionTier: 'core',
        componentDescription:
          'Quarterly interactive workshops on stress boundaries, burnout awareness, and supportive leadership.',
        quantityOrFrequency: '4 quarterly interactive sessions',
        startMonth: 1,
        endMonth: 12,
        cadence: 'quarterly',
        applicableAudience: 'People managers and general employee groups',
        configurableParameters: ['Virtual vs. on-site delivery', 'Manager-only track'],
      },
      {
        id: 'mw-mindfulness-app',
        catalogueServiceId: 'cat-dw-meditation-sleep',
        componentRole: 'Daily Self-Guided Calm & Sleep Tool',
        inclusionTier: 'core',
        componentDescription:
          'Provides low-friction daily breathwork, meditation, and sleep audio between formal sessions.',
        quantityOrFrequency: 'Continuous daily self-paced access',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'All active employees',
        configurableParameters: ['Optional family access'],
      },
      {
        id: 'mw-awareness-campaigns',
        catalogueServiceId: 'cat-pw-awareness-webinars',
        componentRole: 'Thematic Wellbeing Awareness Drives',
        inclusionTier: 'optional',
        componentDescription:
          'Optional organisation-wide awareness campaigns aligned with mental health awareness calendar moments.',
        quantityOrFrequency: 'Semi-annual or quarterly awareness campaigns',
        startMonth: 3,
        endMonth: 10,
        cadence: 'event_based',
        applicableAudience: 'All employees',
        configurableParameters: ['Campaign themes and cadence'],
      },
    ],
    milestones: [
      {
        id: 'mw-m1',
        month: 1,
        title: 'Confidentiality Charter & EAP Launch',
        description:
          'Leadership communication introducing 24/7 EAP helpline and strict employee privacy assurance.',
      },
      {
        id: 'mw-m2',
        month: 2,
        title: 'People Manager Awareness Workshop',
        description:
          'Dedicated session equipping managers to signpost confidential support appropriately.',
      },
      {
        id: 'mw-m6',
        month: 6,
        title: 'Mid-Year Stress & Recovery Series',
        description:
          'Interactive burnout-prevention workshop and anonymised utilisation check-in.',
      },
      {
        id: 'mw-m10',
        month: 10,
        title: 'World Mental Health Month Campaign',
        description:
          'Organisation-wide awareness event reinforcing everyday mindfulness and EAP access.',
      },
    ],
    limitations: [
      'Individual counselling participation and topics are strictly confidential and never shared with HR.',
      'Not an emergency psychiatric crisis or inpatient mental healthcare service.',
      'Workshops are educational and do not substitute for individual clinical care.',
    ],
  },

  // D. OPD Access Programme
  {
    id: 'tpl-opd-access',
    name: 'OPD Access Programme',
    categoryId: 'opd_access',
    programmeType: 'modular',
    shortDescription:
      'Structured outpatient care programme combining doctor teleconsultations, lab diagnostics, and OPD pharmacy allowances with optional specialist and dental/vision modules.',
    detailedDescription:
      'Complements hospitalisation-only group medical insurance by organising routine outpatient care into clear core access (GP, OPD pharmacy/consult wallet, home/centre lab diagnostics) and modular optional add-ons (specialists, dental & vision, physiotherapy).',
    objectives: [
      'Offset routine out-of-pocket outpatient medical expenses',
      'Combine convenient digital care with physical clinic and lab access',
      'Allow modular expansion into dental, vision, specialist, or physiotherapy OPD care',
    ],
    tags: [
      'opd',
      'consultations',
      'pharmacy',
      'diagnostics',
      'dental',
      'vision',
      'physiotherapy',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 12,
    supportedDurations: [12],
    targetWorkforce:
      'Organisations extending routine outpatient healthcare support alongside existing group medical insurance',
    applicableWorkforceSegments: [
      'All full-time employees',
      'Nominated family members (spouse, children, or parents per policy)',
    ],
    familyApplicability: 'employee_and_dependents',
    deliveryModes: ['digital', 'in_clinic', 'home_collection', 'hybrid'],
    locationApplicability: 'multi_city_network',
    eligibilitySummary:
      'Active employees enrolled for the annual policy cycle; family sharing configurable per wallet rules.',
    components: [
      {
        id: 'opd-gp-teleconsult',
        catalogueServiceId: 'cat-pc-gp-teleconsult',
        componentRole: 'First-Line Virtual GP Access',
        inclusionTier: 'core',
        componentDescription:
          'Provides rapid digital general physician access before escalating to clinic visits.',
        quantityOrFrequency: 'Continuous fair-use access for 12 months',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Employees and enrolled dependents',
        configurableParameters: ['Dependent eligibility'],
      },
      {
        id: 'opd-wallet-core',
        catalogueServiceId: 'cat-opd-consult-pharmacy',
        componentRole: 'Core OPD Consultation & Pharmacy Allowance',
        inclusionTier: 'core',
        componentDescription:
          'Annual structured allowance covering outpatient doctor consultations and prescribed medicines.',
        quantityOrFrequency: 'Annual wallet cap across 12-month policy period',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        inclusionRule: 'Primary outpatient financial benefit anchor',
        applicableAudience: 'Employees and enrolled dependents',
        configurableParameters: [
          'Annual wallet ceiling',
          'Cashless wallet vs. reimbursement mode',
          'Dependent sharing rules',
        ],
      },
      {
        id: 'opd-lab-diagnostics',
        catalogueServiceId: 'cat-diag-lab-home',
        componentRole: 'Prescribed Outpatient Diagnostics',
        inclusionTier: 'core',
        componentDescription:
          'Supports doctor-prescribed blood and pathology tests via doorstep pickup or partner labs.',
        quantityOrFrequency: 'Annual diagnostic sub-limit or wallet share',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        dependsOnComponentIds: ['opd-gp-teleconsult'],
        applicableAudience: 'Employees and enrolled dependents',
        configurableParameters: ['Sub-limit cap', 'Pin-code network verification'],
      },
      {
        id: 'opd-specialist-opt',
        catalogueServiceId: 'cat-pc-specialist-teleconsult',
        componentRole: 'Specialist Virtual Consultation Module',
        inclusionTier: 'optional',
        componentDescription:
          'Adds scheduled virtual specialist consultations across key outpatient disciplines.',
        quantityOrFrequency: 'Up to 6 – 12 scheduled consults / year',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Employees and enrolled dependents',
        configurableParameters: ['Annual specialist visit cap'],
      },
      {
        id: 'opd-dental-vision-opt',
        catalogueServiceId: 'cat-opd-dental-vision',
        componentRole: 'Dental & Vision Care Module',
        inclusionTier: 'optional',
        componentDescription:
          'Extends OPD scope to preventive dental care, annual eye exams, and prescription eyewear sub-limits.',
        quantityOrFrequency: 'Annual preventive dental & vision sub-limit',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Employees (optional family sharing)',
        configurableParameters: ['Dental/vision annual sub-limits'],
      },
      {
        id: 'opd-physio-opt',
        catalogueServiceId: 'cat-opd-physio-procedures',
        componentRole: 'Physiotherapy & Minor OPD Module',
        inclusionTier: 'optional',
        componentDescription:
          'Adds structured musculoskeletal physiotherapy sessions and defined minor outpatient procedures.',
        quantityOrFrequency: 'Capped annual physiotherapy session allowance',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Active employees',
        configurableParameters: ['Session cap per year'],
      },
    ],
    milestones: [
      {
        id: 'opd-m1',
        month: 1,
        title: 'OPD Policy Guidelines & Wallet Activation',
        description:
          'Employees receive eligibility summary, claim/cashless instructions, and dependent enrolment confirmation.',
      },
      {
        id: 'opd-m6',
        month: 6,
        title: 'Mid-Year Utilisation & Balance Reminder',
        description:
          'Employees reminded of active outpatient categories and remaining annual wallet window.',
      },
      {
        id: 'opd-m11',
        month: 11,
        title: 'Pre-Renewal Claim Submission Window',
        description:
          'Final reminder ahead of annual cycle close for eligible receipt submissions.',
      },
    ],
    limitations: [
      'Does not calculate actuarial premiums, claim ratios, or commercial insurance underwriting.',
      'Finance and HR must independently verify payroll taxability and alignment with existing GMC policies.',
      'Physical clinic and home-collection serviceability varies by city tier.',
    ],
  },

  // E. Fitness & Lifestyle Programme
  {
    id: 'tpl-fitness-lifestyle',
    name: 'Fitness & Lifestyle Programme',
    categoryId: 'fitness_lifestyle',
    programmeType: 'focused',
    shortDescription:
      'Active-lifestyle programme pairing digital workouts, monthly nutrition coaching, and habit challenges with optional gym passes and lifestyle coaching.',
    detailedDescription:
      'Built for organisations aiming to encourage regular physical movement, balanced daily nutrition, and team energy over a focused 6-month (or extended 12-month) horizon with equitable digital defaults and optional urban gym access.',
    objectives: [
      'Build consistent physical activity habits across office and remote staff',
      'Pair structured movement with practical nutrition coaching',
      'Foster friendly voluntary team engagement through habit milestones',
    ],
    tags: [
      'fitness',
      'gym',
      'workouts',
      'nutrition',
      'lifestyle',
      'habits',
      'weight management',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 6,
    supportedDurations: [3, 6, 12],
    targetWorkforce:
      'Desk-based, hybrid, and urban/distributed teams focused on physical energy and active habits',
    applicableWorkforceSegments: [
      'All employees (digital workouts & habit platform)',
      'Metro & Tier-1 opt-in participants (optional gym access)',
    ],
    familyApplicability: 'optional_family_addon',
    deliveryModes: ['digital', 'in_clinic', 'hybrid'],
    locationApplicability: 'pan_india_digital',
    eligibilitySummary:
      'Open voluntary enrolment for active employees; optional gym subsidies may be structured as elective perks.',
    components: [
      {
        id: 'fl-digital-workouts',
        catalogueServiceId: 'cat-fit-digital-workouts',
        componentRole: 'Universal Digital Fitness Core',
        inclusionTier: 'core',
        componentDescription:
          'Provides live classes, progressive workout plans, and desk-mobility routines accessible to every employee.',
        quantityOrFrequency: 'Unlimited live & on-demand workout access',
        startMonth: 1,
        endMonth: 6,
        cadence: 'continuous',
        applicableAudience: 'All active employees and optional household members',
        configurableParameters: ['Live class calendar'],
      },
      {
        id: 'fl-nutrition-coaching',
        catalogueServiceId: 'cat-nl-nutrition-coaching',
        componentRole: 'Monthly Nutrition Check-Ins',
        inclusionTier: 'core',
        componentDescription:
          'Complements exercise routines with practical monthly nutritionist consultations and meal guidance.',
        quantityOrFrequency: '1 coaching touchpoint per month',
        startMonth: 1,
        endMonth: 6,
        cadence: 'monthly',
        applicableAudience: 'Voluntarily enrolled employees',
        configurableParameters: ['Monthly vs. bi-monthly check-in cadence'],
      },
      {
        id: 'fl-habit-platform',
        catalogueServiceId: 'cat-dw-habit-platform',
        componentRole: 'Activity Tracking & Team Challenges',
        inclusionTier: 'core',
        componentDescription:
          'Drives momentum through step sync, hydration/sleep habit streaks, and structured team challenges.',
        quantityOrFrequency: 'Continuous tracking + 2 themed challenges per 6 months',
        startMonth: 1,
        endMonth: 6,
        cadence: 'continuous',
        applicableAudience: 'All active employees',
        configurableParameters: ['Challenge themes and duration'],
      },
      {
        id: 'fl-gym-membership',
        catalogueServiceId: 'cat-fit-gym-membership',
        componentRole: 'In-Person Gym & Studio Pass',
        inclusionTier: 'optional',
        componentDescription:
          'Adds multi-centre physical gym and studio access for employees in covered urban hubs.',
        quantityOrFrequency: 'Active membership across programme duration',
        startMonth: 1,
        endMonth: 6,
        cadence: 'continuous',
        inclusionRule:
          'Optional elective perk where partner gym density fits workforce cities',
        applicableAudience: 'Opt-in employees in Metro and Tier-1 cities',
        configurableParameters: ['Corporate subsidy vs. co-pay split'],
      },
      {
        id: 'fl-weight-lifestyle',
        catalogueServiceId: 'cat-nl-weight-lifestyle',
        componentRole: 'Structured Lifestyle Coaching Cohort',
        inclusionTier: 'optional',
        componentDescription:
          'Optional behaviour-led 6-month coaching cohort for employees choosing deeper habit accountability.',
        quantityOrFrequency: 'Bi-weekly coach reviews across 24 weeks',
        startMonth: 1,
        endMonth: 6,
        cadence: 'custom',
        cadenceDetail: 'Bi-weekly coach check-ins across 6-month cohort',
        applicableAudience: 'Voluntary opt-in employees',
        configurableParameters: ['Cohort size cap'],
      },
    ],
    milestones: [
      {
        id: 'fl-m1',
        month: 1,
        title: 'Kickoff Movement Challenge & Onboarding',
        description:
          'Employees join digital workout library, connect step tracking, and book initial nutrition session.',
      },
      {
        id: 'fl-m3',
        month: 3,
        title: 'Mid-Cycle Habit Milestone',
        description:
          'Team challenge wrap-up and mid-programme nutrition/lifestyle check-in.',
      },
      {
        id: 'fl-m6',
        month: 6,
        title: 'Cycle Wrap-Up & Continuity Planning',
        description:
          'Celebrate voluntary participation milestones and evaluate extension to a 12-month calendar.',
      },
    ],
    limitations: [
      'Physical gym network coverage is strongest in Metro and Tier-1 cities; digital core keeps regional access equitable.',
      'Does not include wearable hardware, commercial supplements, or guaranteed physical outcome claims.',
    ],
  },

  // F. Chronic Care Support Programme
  {
    id: 'tpl-chronic-care-support',
    name: 'Chronic Care Support Programme',
    categoryId: 'chronic_care_support',
    programmeType: 'focused',
    shortDescription:
      'Voluntary, confidential ongoing support structure pairing diabetes/hypertension care coaching with GP access, nutrition guidance, and periodic lab support.',
    detailedDescription:
      'Offers employees and eligible family members who voluntarily self-enrol a structured 12-month care-coordination rhythm—combining regular lifestyle adherence coaching, virtual physician touchpoints, nutrition support, and optional senior parent navigation.',
    objectives: [
      'Provide strictly voluntary, confidential support for ongoing metabolic and blood-pressure routines',
      'Reinforce continuity between periodic lab checks, nutrition habits, and physician reviews',
      'Optionally ease caregiver load through elder-care navigation for senior parents',
    ],
    tags: [
      'chronic care',
      'diabetes',
      'hypertension',
      'elder care',
      'care coaching',
      'condition support',
    ],
    isIllustrative: true,
    status: 'active',
    defaultDurationMonths: 12,
    supportedDurations: [6, 12],
    targetWorkforce:
      'Organisations offering voluntary condition-support benefits to employees and eligible family members',
    applicableWorkforceSegments: [
      'Self-enrolled adult employees',
      'Eligible spouses and senior parents (optional elder care)',
    ],
    familyApplicability: 'employee_and_dependents',
    deliveryModes: ['digital', 'home_collection', 'hybrid'],
    locationApplicability: 'multi_city_network',
    eligibilitySummary:
      'Strictly voluntary self-enrolment for eligible adult employees and covered family members; zero employer visibility into individual health status.',
    components: [
      {
        id: 'cc-condition-core',
        catalogueServiceId: 'cat-cc-diabetes-hypertension',
        componentRole: 'Core Condition Support & Care Coaching',
        inclusionTier: 'core',
        componentDescription:
          'Anchors the programme with monthly confidential lifestyle adherence coaching and periodic review reminders.',
        quantityOrFrequency: 'Monthly coach check-ins across 12 months',
        startMonth: 1,
        endMonth: 12,
        cadence: 'monthly',
        inclusionRule: 'Voluntary self-enrolment only; never mandated by employer',
        applicableAudience: 'Self-enrolled employees and eligible dependents',
        configurableParameters: ['6-month vs. 12-month enrolment window'],
      },
      {
        id: 'cc-gp-access',
        catalogueServiceId: 'cat-pc-gp-teleconsult',
        componentRole: 'Ongoing Virtual Physician Reviews',
        inclusionTier: 'core',
        componentDescription:
          'Supports periodic non-emergency doctor consultations between treating-specialist visits.',
        quantityOrFrequency: 'Continuous virtual GP access',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Enrolled employees and eligible dependents',
        configurableParameters: ['Dependent access scope'],
      },
      {
        id: 'cc-nutrition-support',
        catalogueServiceId: 'cat-nl-nutrition-coaching',
        componentRole: 'Condition-Aligned Lifestyle Nutrition',
        inclusionTier: 'core',
        componentDescription:
          'Provides quarterly nutritionist check-ins focused on everyday meal timing and practical dietary habits.',
        quantityOrFrequency: 'Quarterly nutrition coaching sessions',
        startMonth: 1,
        endMonth: 12,
        cadence: 'quarterly',
        dependsOnComponentIds: ['cc-condition-core'],
        applicableAudience: 'Self-enrolled participants',
        configurableParameters: ['Session frequency'],
      },
      {
        id: 'cc-periodic-labs',
        catalogueServiceId: 'cat-diag-lab-home',
        componentRole: 'Periodic Home-Collection Lab Support',
        inclusionTier: 'core',
        componentDescription:
          'Enables convenient periodic home sample collection for physician-prescribed monitoring tests.',
        quantityOrFrequency: 'Quarterly or semi-annual prescribed test allowance',
        startMonth: 1,
        endMonth: 12,
        cadence: 'quarterly',
        applicableAudience: 'Self-enrolled participants in serviceable pin codes',
        configurableParameters: ['Annual monitoring lab allowance'],
      },
      {
        id: 'cc-elder-care',
        catalogueServiceId: 'cat-cc-elder-care',
        componentRole: 'Senior Parent Care Navigation',
        inclusionTier: 'optional',
        componentDescription:
          'Optional caregiver support providing dedicated care coordination for employees’ ageing parents.',
        quantityOrFrequency: 'Continuous annual care-navigation membership',
        startMonth: 1,
        endMonth: 12,
        cadence: 'continuous',
        applicableAudience: 'Nominated senior parents/in-laws of active employees',
        configurableParameters: ['Number of nominated parents per employee'],
      },
      {
        id: 'cc-baseline-checkup',
        catalogueServiceId: 'cat-diag-annual-checkup',
        componentRole: 'Voluntary Annual Preventive Baseline',
        inclusionTier: 'optional',
        componentDescription:
          'Optional broad preventive screening check-up to pair with general wellness enrolment.',
        quantityOrFrequency: '1 annual preventive check-up voucher',
        startMonth: 1,
        endMonth: 3,
        cadence: 'one_time',
        applicableAudience: 'Active employees',
        configurableParameters: ['Optional dependent voucher'],
      },
    ],
    milestones: [
      {
        id: 'cc-m1',
        month: 1,
        title: 'Confidential Self-Enrolment Opens',
        description:
          'Private opt-in communication highlights confidentiality guarantees and onboarding steps.',
      },
      {
        id: 'cc-m4',
        month: 4,
        title: 'Q1 Routine Adherence Review',
        description:
          'Enrolled participants complete periodic habit review and optional prescribed lab check-in.',
      },
      {
        id: 'cc-m8',
        month: 8,
        title: 'Mid-Year Nutrition & Physician Check-In',
        description: 'Quarterly nutrition refinement and virtual physician touchpoint.',
      },
      {
        id: 'cc-m12',
        month: 12,
        title: 'Annual Continuity Review',
        description:
          'Individual continuation preferences confirmed privately with participants; only anonymised aggregate metrics shared with HR.',
      },
    ],
    limitations: [
      'Strictly voluntary self-enrolment—employers never receive individual medical or condition lists.',
      'Complements, and never replaces, an individual’s treating specialist or emergency medical care.',
      'Does not infer employee health risks or assert clinical efficacy.',
    ],
  },
];
