import type { LabeledOption } from '../types/assessment';
import type {
  CatalogueCategoryDefinition,
  CatalogueDeliveryMode,
  CatalogueFilterState,
  CatalogueService,
  CatalogueServiceType,
  FamilyApplicability,
  LocationApplicability,
} from '../types/catalogue';

export const CATALOGUE_DATA_DISCLAIMER =
  'All service descriptions, coverage outlines, and indicative INR ranges in this catalogue are illustrative sample data for planning exploration only. They do not represent live vendor availability, contractual pricing, insurance underwriting, or clinical recommendations.';

export const INITIAL_CATALOGUE_FILTERS: CatalogueFilterState = {
  searchQuery: '',
  categoryId: 'all',
  deliveryMode: 'all',
  serviceType: 'all',
  familyApplicability: 'all',
  locationApplicability: 'all',
};

export const DELIVERY_MODE_OPTIONS: readonly LabeledOption<CatalogueDeliveryMode>[] = [
  { id: 'digital', label: 'Digital / Virtual' },
  { id: 'in_clinic', label: 'In-Clinic / Centre' },
  { id: 'home_collection', label: 'Home Collection / Visit' },
  { id: 'onsite', label: 'On-Site Workplace' },
  { id: 'hybrid', label: 'Hybrid Delivery' },
];

export const SERVICE_TYPE_OPTIONS: readonly LabeledOption<CatalogueServiceType>[] = [
  { id: 'consultation', label: 'Consultation' },
  { id: 'screening_package', label: 'Screening & Diagnostics' },
  { id: 'allowance_benefit', label: 'OPD Allowance / Benefit' },
  { id: 'coaching_programme', label: 'Coaching Programme' },
  { id: 'membership', label: 'Membership Access' },
  { id: 'digital_platform', label: 'Digital Platform' },
  { id: 'condition_programme', label: 'Condition Support' },
  { id: 'workplace_event', label: 'Workplace Event / Session' },
];

export const FAMILY_APPLICABILITY_OPTIONS: readonly LabeledOption<FamilyApplicability>[] =
  [
    { id: 'employee_only', label: 'Employee only' },
    { id: 'employee_and_dependents', label: 'Employee & dependents' },
    { id: 'optional_family_addon', label: 'Optional family add-on' },
  ];

export const LOCATION_APPLICABILITY_OPTIONS: readonly LabeledOption<LocationApplicability>[] =
  [
    { id: 'pan_india_digital', label: 'Pan-India (Digital access)' },
    { id: 'multi_city_network', label: 'Multi-city partner network' },
    { id: 'metro_and_tier1', label: 'Metro & Tier-1 cities' },
    { id: 'client_premises', label: 'Client office premises' },
  ];

export const CATALOGUE_CATEGORIES: readonly CatalogueCategoryDefinition[] = [
  {
    id: 'primary_care',
    name: 'Primary Care',
    shortName: 'Primary Care',
    description:
      'Everyday doctor access including general physician, specialist, in-clinic, and follow-up consultations.',
    subcategories: [
      'General physician teleconsultation',
      'Specialist teleconsultation',
      'In-clinic consultations',
      'Follow-up consultations',
    ],
  },
  {
    id: 'diagnostics',
    name: 'Diagnostics',
    shortName: 'Diagnostics',
    description:
      'Preventive health check-ups, laboratory testing, home sample collection, and diagnostic centre screening packages.',
    subcategories: [
      'Preventive health checkups',
      'Laboratory diagnostics',
      'Home sample collection',
      'Diagnostic centre visits',
      'Screening packages',
    ],
  },
  {
    id: 'opd_services',
    name: 'OPD Services',
    shortName: 'OPD Services',
    description:
      'Outpatient healthcare coverage across consultations, pharmacy, dental, vision, physiotherapy, vaccinations, and minor procedures.',
    subcategories: [
      'Consultation',
      'Pharmacy',
      'Dental',
      'Vision',
      'Physiotherapy',
      'Vaccination',
      'OPD procedures',
    ],
  },
  {
    id: 'mental_wellness',
    name: 'Mental Wellness',
    shortName: 'Mental Wellness',
    description:
      'Confidential counselling, Employee Assistance Programmes (EAP), stress management, and group resilience sessions.',
    subcategories: [
      'Counselling',
      'Mental wellness sessions',
      'Stress management',
      'Employee assistance programmes',
    ],
  },
  {
    id: 'nutrition_lifestyle',
    name: 'Nutrition & Lifestyle',
    shortName: 'Nutrition',
    description:
      'Dietitian consultations, personalised nutrition coaching, weight management, and sustainable habit guidance.',
    subcategories: [
      'Nutrition consultation',
      'Diet coaching',
      'Weight management',
      'Lifestyle coaching',
    ],
  },
  {
    id: 'fitness',
    name: 'Fitness',
    shortName: 'Fitness',
    description:
      'Gym and studio memberships, structured workout programmes, and live or on-demand digital fitness access.',
    subcategories: [
      'Gym memberships',
      'Fitness programmes',
      'Workout programmes',
      'Digital fitness content',
    ],
  },
  {
    id: 'digital_wellness',
    name: 'Digital Wellness',
    shortName: 'Digital Wellness',
    description:
      'Self-guided digital wellness platforms, activity and sleep tracking, habit programmes, and mindfulness tools.',
    subcategories: [
      'Digital wellness platforms',
      'Health trackers',
      'Habit programmes',
      'Sleep and activity tracking',
      'Meditation',
    ],
  },
  {
    id: 'chronic_care',
    name: 'Chronic Care & Condition Management',
    shortName: 'Chronic Care',
    description:
      'Structured lifestyle and care-coordination programmes for diabetes, hypertension, elder care, and ongoing conditions.',
    subcategories: [
      'Diabetes management',
      'Hypertension management',
      'Elder care support',
      'Condition-specific programmes',
    ],
  },
  {
    id: 'preventive_workplace',
    name: 'Preventive & Workplace Wellness',
    shortName: 'Workplace Wellness',
    description:
      'On-site health camps, interactive awareness webinars, preventive campaigns, and organisation-wide wellness drives.',
    subcategories: [
      'Workplace health camps',
      'Health awareness sessions',
      'Webinars',
      'Preventive campaigns',
      'Workplace wellness initiatives',
    ],
  },
];

export const CATALOGUE_SERVICES: readonly CatalogueService[] = [
  // A. Primary Care
  {
    id: 'cat-pc-gp-teleconsult',
    name: '24/7 General Physician Teleconsultation',
    categoryId: 'primary_care',
    subcategory: 'General physician teleconsultation',
    shortDescription:
      'On-demand video and audio consultations with qualified general physicians plus structured follow-up reviews.',
    detailedDescription:
      'Provides employees and eligible family members with round-the-clock virtual primary care consultations for routine non-emergency symptoms, prescription renewals, and digital follow-ups within a defined window.',
    serviceType: 'consultation',
    deliveryModes: ['digital'],
    targetAudience: 'All corporate employees across metro, regional, and remote teams',
    eligibility:
      'Active full-time employees; optional inclusion for immediate dependents',
    coverageDetails:
      'Video, voice, or chat primary consultations with digital visit summaries and follow-up queries.',
    usageFrequency: 'Unlimited fair-use consultations per policy year (illustrative)',
    includedComponents: [
      'General physician video and audio consultations',
      'Digital prescription and visit summary',
      '7-day follow-up consultation for the same episode',
    ],
    optionalComponents: ['Regional language physician matching'],
    exclusionsOrLimitations: [
      'Not intended for medical emergencies or acute trauma care',
      'Does not include cost of prescribed medicines or laboratory tests',
      'Controlled substance prescriptions remain subject to telemedicine regulations',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹350 – ₹750',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative planning range only; varies by family size and utilisation model.',
    },
    tags: ['teleconsultation', 'gp', 'doctor', 'virtual care', 'follow-up', '24x7'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-pc-specialist-teleconsult',
    name: 'Multi-Specialty Virtual Consultations',
    categoryId: 'primary_care',
    subcategory: 'Specialist teleconsultation',
    shortDescription:
      'Scheduled virtual consultations across key clinical specialties including dermatology, paediatrics, gynaecology, and orthopaedics.',
    detailedDescription:
      'Gives employees convenient scheduled access to specialist doctors without travel time, helping bridge gaps in regional locations while supporting follow-up continuity.',
    serviceType: 'consultation',
    deliveryModes: ['digital'],
    targetAudience: 'Distributed teams and families seeking timely specialist guidance',
    eligibility: 'Enrolled employees and nominated family members',
    coverageDetails:
      'Appointment-based video consultations across 15+ commonly used outpatient specialties with structured follow-up.',
    usageFrequency: 'Up to 6 – 12 consultations per employee per year (illustrative)',
    includedComponents: [
      'Scheduled video specialist consultations',
      'Pre-visit report upload and review',
      'Follow-up consultation within 7 days',
    ],
    optionalComponents: ['Second-opinion medical review add-on'],
    exclusionsOrLimitations: [
      'Super-specialty or surgical evaluations may require in-person examination',
      'Diagnostic imaging and procedures are outside consultation scope',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹600 – ₹1,400',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative sample range; depends on specialty panel and annual cap.',
    },
    tags: ['specialist', 'teleconsultation', 'gynaecology', 'paediatrics', 'virtual'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-pc-inclinic-consult',
    name: 'In-Clinic Primary & Follow-Up Consultations',
    categoryId: 'primary_care',
    subcategory: 'In-clinic consultations',
    shortDescription:
      'Cashless or voucher-backed in-person doctor appointments at partner neighbourhood clinics.',
    detailedDescription:
      'Supports employees who prefer physical examination or require hands-on primary care assessment, paired with structured follow-up visits at partner outpatient clinics.',
    serviceType: 'consultation',
    deliveryModes: ['in_clinic'],
    targetAudience: 'Office-based, field, and plant employees in covered cities',
    eligibility: 'Active employees with optional dependent enrolment',
    coverageDetails:
      'In-person general physician and select specialist clinic appointments booked through a digital pass.',
    usageFrequency: 'Up to 4 – 6 clinic visits per year (illustrative)',
    includedComponents: [
      'Appointment booking at partner clinics',
      'In-person consultation fee coverage up to per-visit cap',
      'Follow-up visit guidance as per clinic policy',
    ],
    optionalComponents: ['Reimbursement fallback for non-network towns'],
    exclusionsOrLimitations: [
      'Physical clinic density varies outside Metro and Tier-1/Tier-2 hubs',
      'Procedures, consumables, and injections billed separately',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹1,000 – ₹2,200',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative range based on capped visit allowances.',
    },
    tags: ['in-clinic', 'doctor', 'physical visit', 'primary care', 'follow-up'],
    status: 'active',
    isIllustrative: true,
  },

  // B. Diagnostics
  {
    id: 'cat-diag-annual-checkup',
    name: 'Annual Preventive Health Check-Up Package',
    categoryId: 'diagnostics',
    subcategory: 'Preventive health checkups',
    shortDescription:
      'Standardised annual preventive screening panel available via home sample collection or nearby diagnostic centres.',
    detailedDescription:
      'A structured baseline health screening covering common metabolic, lipid, liver, kidney, and blood count markers, designed to encourage voluntary annual check-ups across a workforce.',
    serviceType: 'screening_package',
    deliveryModes: ['home_collection', 'in_clinic', 'hybrid'],
    targetAudience: 'All adult employees seeking annual baseline health awareness',
    eligibility:
      'Full-time employees; optional paid or subsidised vouchers for dependents',
    coverageDetails:
      'Core pathology screening panel (~45–60 parameters) with digital report delivery and optional doctor report walkthrough.',
    usageFrequency: '1 comprehensive screening per employee per year',
    includedComponents: [
      'Complete blood count, fasting blood sugar, and HbA1c',
      'Lipid, liver, kidney, and thyroid baseline profiles',
      'Choice of home phlebotomy or diagnostic centre appointment',
      'Confidential digital report delivered directly to the employee',
    ],
    optionalComponents: [
      'Post-report general physician consultation',
      'ECG or radiology centre add-on for higher age bands',
    ],
    exclusionsOrLimitations: [
      'Individual diagnostic reports are strictly confidential and never shared with employers',
      'Imaging tests (X-ray, ultrasound, ECG) require diagnostic centre visits rather than home collection',
      'Serviceability of home collection depends on pin-code coverage',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹900 – ₹2,400',
      billingBasis: 'per completed check-up (illustrative)',
      note: 'Illustrative per-redemption range depending on parameter depth.',
    },
    tags: ['preventive', 'annual checkup', 'screening', 'home collection', 'diagnostics'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-diag-lab-home',
    name: 'On-Demand Laboratory Diagnostics & Home Collection',
    categoryId: 'diagnostics',
    subcategory: 'Home sample collection',
    shortDescription:
      'Prescribed blood and pathology tests with scheduled doorstep sample pickup or partner lab drop-in.',
    detailedDescription:
      'Enables employees and family members to fulfil doctor-prescribed diagnostic tests conveniently from home or nearby accredited labs under an annual allowance or discounted rate card.',
    serviceType: 'screening_package',
    deliveryModes: ['home_collection', 'in_clinic'],
    targetAudience: 'Employees and dependents managing routine diagnostic prescriptions',
    eligibility: 'Active employees and enrolled dependents',
    coverageDetails:
      'Routine pathology tests (blood, urine, vitamin, hormonal panels) booked digitally with transparent test lists.',
    usageFrequency: 'Subject to annual diagnostic limit or per-test cap',
    includedComponents: [
      'Scheduled home sample pickup in serviceable pin codes',
      'Partner diagnostic centre walk-in option',
      'Digital test report access within standard turnaround times',
    ],
    exclusionsOrLimitations: [
      'Specialised genetic, oncology, or inpatient pathology tests excluded',
      'Early-morning fasting slots require advance booking',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹800 – ₹2,500',
      billingBasis: 'indicative annual allowance / employee',
      note: 'Illustrative wallet sizing only; actual spend depends on utilisation.',
    },
    tags: ['laboratory', 'pathology', 'home sample collection', 'blood test', 'lab'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-diag-centre-screening',
    name: 'Diagnostic Centre Comprehensive Screening',
    categoryId: 'diagnostics',
    subcategory: 'Diagnostic centre visits',
    shortDescription:
      'In-centre preventive screening combining pathology tests with non-invasive cardiac and imaging assessments.',
    detailedDescription:
      'Designed for organisations offering deeper preventive check-ups at partner diagnostic centres, incorporating equipment-based checks alongside standard laboratory panels.',
    serviceType: 'screening_package',
    deliveryModes: ['in_clinic'],
    targetAudience:
      'Employees preferring comprehensive single-visit diagnostic centre check-ups',
    eligibility: 'Eligible employee cohorts as defined by HR policy',
    coverageDetails:
      'Single-appointment diagnostic centre package covering lab panels plus select non-invasive diagnostics such as ECG or basic imaging.',
    usageFrequency: 'Once per year per eligible participant',
    includedComponents: [
      'Pre-booked diagnostic centre slot',
      'Comprehensive preventive blood & urine panel',
      'Select centre-based non-invasive screenings (e.g. ECG)',
      'Digital report summary for personal use',
    ],
    optionalComponents: ['Women-specific or senior-parent preventive add-on panels'],
    exclusionsOrLimitations: [
      'Available primarily in Metro and Tier-1 cities with full-service diagnostic centres',
      'Advanced MRI/CT scans are excluded unless separately specified',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'metro_and_tier1',
    indicativePrice: {
      rangeLabel: '₹2,200 – ₹4,500',
      billingBasis: 'per completed package (illustrative)',
      note: 'Illustrative range depending on imaging inclusions.',
    },
    tags: [
      'diagnostic centre',
      'screening package',
      'ecg',
      'preventive',
      'comprehensive',
    ],
    status: 'active',
    isIllustrative: true,
  },

  // C. OPD Services
  {
    id: 'cat-opd-consult-pharmacy',
    name: 'OPD Consultation & Pharmacy Wallet',
    categoryId: 'opd_services',
    subcategory: 'Pharmacy',
    shortDescription:
      'Annual outpatient allowance covering routine doctor consultations and prescribed pharmacy purchases.',
    detailedDescription:
      'A structured corporate OPD benefit designed to offset day-to-day outpatient expenses that fall outside hospitalisation-only group medical insurance, supporting cashless wallets or receipt claims.',
    serviceType: 'allowance_benefit',
    deliveryModes: ['hybrid', 'digital', 'in_clinic'],
    targetAudience:
      'Organisations expanding routine healthcare support beyond GMC hospitalisation',
    eligibility: 'Active employees; configurable for spouse, children, or parents',
    coverageDetails:
      'Shared annual outpatient balance usable for doctor consultations and prescribed medicines with valid prescriptions.',
    usageFrequency: 'Annual wallet limit; valid within programme cycle',
    includedComponents: [
      'Outpatient doctor consultation coverage (virtual and in-clinic)',
      'Prescribed pharmacy order fulfilment or receipt reimbursement',
      'Digital claim tracking and balance visibility',
    ],
    optionalComponents: ['Diagnostics sub-limit within the same OPD wallet'],
    exclusionsOrLimitations: [
      'Over-the-counter cosmetics, supplements without prescription, and non-medical items excluded',
      'Unused balances typically lapse at policy year-end unless contractually structured otherwise',
      'Taxability and payroll reporting rules must be reviewed by corporate finance',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹3,000 – ₹10,000',
      billingBasis: 'illustrative annual wallet cap / employee',
      note: 'Illustrative allowance range; does not include administrative or GST estimates.',
    },
    tags: ['opd', 'pharmacy', 'medicines', 'consultation', 'wallet', 'reimbursement'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-opd-dental-vision',
    name: 'Dental & Vision Care OPD Benefit',
    categoryId: 'opd_services',
    subcategory: 'Dental',
    shortDescription:
      'Preventive and routine outpatient dental check-ups, scaling, eye examinations, and prescription eyewear allowances.',
    detailedDescription:
      'Addresses two high-utility outpatient categories rarely covered under standard hospitalisation insurance: routine dental hygiene/restoration and annual vision exams with corrective eyewear support.',
    serviceType: 'allowance_benefit',
    deliveryModes: ['in_clinic', 'hybrid'],
    targetAudience:
      'Desk-based and general corporate workforces with high screen exposure',
    eligibility: 'Active employees with optional family sharing',
    coverageDetails:
      'Capped annual coverage for preventive dental procedures, optometry consultations, and prescription lenses/frames.',
    usageFrequency:
      '1 – 2 dental check-ups and 1 vision allowance per year (illustrative)',
    includedComponents: [
      'Annual dental consultation and preventive scaling/cleaning',
      'Routine fillings or X-rays within sub-limit',
      'Annual eye check-up and prescription eyewear sub-limit',
    ],
    exclusionsOrLimitations: [
      'Cosmetic dentistry (whitening, veneers, elective orthodontics) excluded',
      'Non-prescription sunglasses and luxury frames beyond cap excluded',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'metro_and_tier1',
    indicativePrice: {
      rangeLabel: '₹1,500 – ₹4,000',
      billingBasis: 'illustrative annual sub-limit / employee',
      note: 'Illustrative cap range; actual cost depends on sub-limit design.',
    },
    tags: ['dental', 'vision', 'eye care', 'opd', 'glasses', 'screen fatigue'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-opd-physio-procedures',
    name: 'Physiotherapy & Minor OPD Procedures',
    categoryId: 'opd_services',
    subcategory: 'Physiotherapy',
    shortDescription:
      'Structured physiotherapy sessions for musculoskeletal recovery plus coverage for minor outpatient procedures.',
    detailedDescription:
      'Supports desk-based and physically demanding workforces experiencing ergonomic strain, posture discomfort, or injury recovery through virtual or clinic-based physiotherapy and minor non-admitted OPD care.',
    serviceType: 'allowance_benefit',
    deliveryModes: ['in_clinic', 'digital', 'hybrid'],
    targetAudience: 'Desk-based, manufacturing, logistics, and field workforces',
    eligibility:
      'Active employees (referral or clinical assessment may apply for multi-session blocks)',
    coverageDetails:
      'Capped outpatient physiotherapy sessions (virtual assessment or clinic visits) and defined minor OPD dressings/procedures.',
    usageFrequency: 'Up to 6 – 10 physiotherapy sessions per year (illustrative)',
    includedComponents: [
      'Initial musculoskeletal physiotherapy evaluation',
      'Guided clinic or tele-physiotherapy sessions',
      'Defined minor outpatient dressing or non-surgical OPD procedures',
    ],
    exclusionsOrLimitations: [
      'Inpatient rehabilitation and surgical day-care procedures covered under GMC rather than OPD',
      'Requires documented clinical need for extended session counts',
    ],
    familyApplicability: 'employee_only',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹1,200 – ₹3,500',
      billingBasis: 'illustrative annual allocation / employee',
      note: 'Illustrative planning estimate only.',
    },
    tags: [
      'physiotherapy',
      'ergonomics',
      'back pain',
      'opd procedures',
      'musculoskeletal',
    ],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-opd-vaccination',
    name: 'Adult & Seasonal Vaccination Programme',
    categoryId: 'opd_services',
    subcategory: 'Vaccination',
    shortDescription:
      'Annual preventive vaccinations (such as seasonal influenza) delivered via clinic vouchers or workplace drives.',
    detailedDescription:
      'Helps organisations support voluntary preventive immunisation across office and multi-city teams through structured clinic appointments or coordinated on-site vaccination days.',
    serviceType: 'allowance_benefit',
    deliveryModes: ['onsite', 'in_clinic', 'hybrid'],
    targetAudience: 'All employees, especially customer-facing, travel, and office teams',
    eligibility: 'Voluntary participation for active employees; optional dependent slots',
    coverageDetails:
      'Standard adult seasonal vaccinations administered by licensed healthcare professionals with digital record receipts.',
    usageFrequency: 'Seasonal or annual voluntary drive',
    includedComponents: [
      'Eligible preventive vaccine dose and administration',
      'Clinic voucher or scheduled office drive coordination',
      'Basic pre-vaccination screening checklist by clinician',
    ],
    exclusionsOrLimitations: [
      'Participation is strictly voluntary; medical contraindications assessed by clinician',
      'Travel-specific specialty vaccines may require separate sourcing',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹700 – ₹1,600',
      billingBasis: 'per administered dose (illustrative)',
      note: 'Illustrative range depending on vaccine type and on-site logistics.',
    },
    tags: ['vaccination', 'flu shot', 'immunisation', 'opd', 'preventive'],
    status: 'active',
    isIllustrative: true,
  },

  // D. Mental Wellness
  {
    id: 'cat-mw-eap-counselling',
    name: 'Employee Assistance Programme (EAP) & 1:1 Counselling',
    categoryId: 'mental_wellness',
    subcategory: 'Employee assistance programmes',
    shortDescription:
      'Confidential 1:1 counselling sessions, multilingual helpline access, and workplace stress support.',
    detailedDescription:
      'A foundational confidential emotional wellbeing programme offering employees and immediate family members private access to qualified counsellors for work stress, personal transitions, burnout, and everyday resilience.',
    serviceType: 'consultation',
    deliveryModes: ['digital', 'hybrid'],
    targetAudience: 'Entire workforce and immediate household members',
    eligibility: 'All active employees and immediate family from day one',
    coverageDetails:
      'Confidential tele/video/chat counselling sessions plus 24/7 intake helpline and manager consultation support.',
    usageFrequency:
      'Up to 6 – 8 confidential sessions per person per year (illustrative)',
    includedComponents: [
      'Confidential 1:1 sessions with qualified psychologists/counsellors',
      '24/7 multilingual emotional support helpline',
      'Self-help stress management guides and assessment tools',
      'Aggregated, fully anonymised quarterly utilisation summaries for HR',
    ],
    optionalComponents: ['In-person counselling referrals in metro locations'],
    exclusionsOrLimitations: [
      'Strict confidentiality: individual utilisation and session content are never disclosed to employers',
      'Not a substitute for emergency psychiatric hospitalisation or crisis emergency services',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹300 – ₹900',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative PEPM/annual planning range for pooled EAP models.',
    },
    tags: ['eap', 'counselling', 'mental health', 'stress management', 'confidential'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-mw-resilience-sessions',
    name: 'Workplace Stress Management & Resilience Sessions',
    categoryId: 'mental_wellness',
    subcategory: 'Mental wellness sessions',
    shortDescription:
      'Facilitated live group workshops on burnout prevention, psychological safety, and manager mental health literacy.',
    detailedDescription:
      'Interactive virtual or on-site group sessions tailored for teams and people managers to build healthy work boundaries, practical coping habits, and supportive team culture.',
    serviceType: 'workplace_event',
    deliveryModes: ['digital', 'onsite', 'hybrid'],
    targetAudience: 'People managers, high-pressure project teams, and general workforce',
    eligibility: 'Open to all employees invited by HR',
    coverageDetails:
      'Facilitated 60–90 minute interactive workshops led by mental wellness facilitators with Q&A and takeaways.',
    usageFrequency: 'Quarterly or monthly calendar series',
    includedComponents: [
      'Facilitated live workshop (virtual or office room)',
      'Manager-specific burnout awareness module option',
      'Post-session practical reflection toolkit',
    ],
    exclusionsOrLimitations: [
      'Educational group format only; does not replace individual clinical therapy',
      'Requires internal HR scheduling and employee communication for strong attendance',
    ],
    familyApplicability: 'employee_only',
    locationApplicability: 'pan_india_digital',
    tags: ['stress management', 'mental wellness', 'workshops', 'burnout', 'managers'],
    status: 'active',
    isIllustrative: true,
  },

  // E. Nutrition & Lifestyle
  {
    id: 'cat-nl-nutrition-coaching',
    name: '1:1 Nutrition Consultation & Diet Coaching',
    categoryId: 'nutrition_lifestyle',
    subcategory: 'Nutrition consultation',
    shortDescription:
      'Personalised consultations with qualified nutritionists focused on practical Indian workplace diets and sustainable habits.',
    detailedDescription:
      'Supports employees in improving daily energy, meal timing, and balanced nutrition across office cafeterias, home cooking, and shift schedules through structured virtual consultations and check-ins.',
    serviceType: 'coaching_programme',
    deliveryModes: ['digital'],
    targetAudience:
      'Employees seeking practical nutrition guidance, including shift and travel staff',
    eligibility: 'Active employees; optional spouse participation',
    coverageDetails:
      'Initial nutritional assessment, practical meal frameworks tailored to regional food preferences, and follow-up coaching calls.',
    usageFrequency: '3 – 6 coaching touchpoints per quarter (illustrative)',
    includedComponents: [
      '1:1 video/audio nutritionist consultation',
      'Practical meal-planning guide adapted to regional cuisine',
      'Scheduled follow-up habit check-ins',
    ],
    optionalComponents: ['Shift-worker meal timing guidance'],
    exclusionsOrLimitations: [
      'Does not include meal delivery, groceries, or commercial supplements',
      'Medical nutrition therapy for acute clinical conditions requires treating physician oversight',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹600 – ₹1,500',
      billingBasis: 'per enrolled participant / cycle (illustrative)',
      note: 'Illustrative programme range; varies by session count.',
    },
    tags: ['nutrition', 'diet coaching', 'meal planning', 'lifestyle', 'energy'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-nl-weight-lifestyle',
    name: 'Weight & Sustainable Lifestyle Coaching',
    categoryId: 'nutrition_lifestyle',
    subcategory: 'Weight management',
    shortDescription:
      'Structured 12-to-24 week behaviour-led coaching combining nutrition habits, daily movement, and sleep routines.',
    detailedDescription:
      'A non-fad, habit-focused lifestyle programme designed for employees who opt in to build steady improvements in weight management, sedentary behaviour, and daily routines.',
    serviceType: 'coaching_programme',
    deliveryModes: ['digital'],
    targetAudience: 'Voluntarily enrolled desk-based and hybrid employees',
    eligibility: 'Opt-in active employees',
    coverageDetails:
      'Structured digital coaching cadence combining bi-weekly coach reviews, habit milestones, and educational content.',
    usageFrequency: '3-month or 6-month structured cohort cycle',
    includedComponents: [
      'Onboarding lifestyle goal-setting session',
      'Bi-weekly coach check-ins and habit feedback',
      'Practical nutrition, activity, and sleep routine modules',
    ],
    exclusionsOrLimitations: [
      'Voluntary opt-in programme; no guaranteed weight or clinical outcome claims',
      'Does not include pharmacological or surgical weight interventions',
    ],
    familyApplicability: 'employee_only',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹1,500 – ₹3,500',
      billingBasis: 'per enrolled participant / 6 months (illustrative)',
      note: 'Illustrative cohort pricing range only.',
    },
    tags: ['weight management', 'lifestyle coaching', 'habits', 'sedentary', 'nutrition'],
    status: 'active',
    isIllustrative: true,
  },

  // F. Fitness
  {
    id: 'cat-fit-gym-membership',
    name: 'Multi-Centre Gym & Fitness Studio Access',
    categoryId: 'fitness',
    subcategory: 'Gym memberships',
    shortDescription:
      'Corporate pass providing access to partner gyms, yoga studios, and group workout centres across major cities.',
    detailedDescription:
      'Offers employees flexible access to physical gyms and boutique fitness studios near home or office without single-facility lock-in, encouraging consistent physical activity.',
    serviceType: 'membership',
    deliveryModes: ['in_clinic', 'hybrid'],
    targetAudience: 'Employees in metro and urban hubs seeking in-person workout spaces',
    eligibility:
      'Opt-in active employees (often structured as corporate subsidy or elective perk)',
    coverageDetails:
      'Partner gym entry, group studio classes (yoga, strength, mobility), and digital booking pass.',
    usageFrequency: 'Monthly or annual membership access (tiered visit caps may apply)',
    includedComponents: [
      'Access to partner gyms and group fitness studios',
      'Digital class scheduling and check-in pass',
      'Basic orientation session where offered by studio',
    ],
    optionalComponents: ['Family member corporate discount pass'],
    exclusionsOrLimitations: [
      'Physical partner density is concentrated in Metro and Tier-1 cities',
      'Dedicated 1:1 personal training is usually excluded from standard membership tiers',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'metro_and_tier1',
    indicativePrice: {
      rangeLabel: '₹4,000 – ₹10,000',
      billingBasis: 'per enrolled employee / year (illustrative)',
      note: 'Illustrative range depending on city tier and studio network breadth.',
    },
    tags: ['gym', 'fitness', 'yoga', 'membership', 'workout', 'physical activity'],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-fit-digital-workouts',
    name: 'Live & On-Demand Digital Fitness Programmes',
    categoryId: 'fitness',
    subcategory: 'Digital fitness content',
    shortDescription:
      'Accessible online workout library and live group fitness classes covering strength, mobility, yoga, and desk stretches.',
    detailedDescription:
      'Enables equitable physical fitness participation across remote, regional, and hybrid employees with beginner-to-advanced guided workout programmes requiring minimal or no equipment.',
    serviceType: 'digital_platform',
    deliveryModes: ['digital'],
    targetAudience: 'All employees, especially hybrid, remote, and multi-city teams',
    eligibility: 'All active employees; optional household sharing',
    coverageDetails:
      'Unlimited access to structured multi-week workout programmes, live instructor classes, and 10-minute desk mobility breaks.',
    usageFrequency: 'Unlimited on-demand & scheduled live classes',
    includedComponents: [
      'On-demand workout video library (yoga, strength, cardio, mobility)',
      'Live virtual group sessions across flexible time slots',
      'Short desk-ergonomic stretch routines',
    ],
    exclusionsOrLimitations: [
      'Requires personal internet connectivity and mobile/desktop device',
      'Participants should consult a physician before intense exercise if managing existing injuries',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹400 – ₹1,200',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative enterprise-wide digital access range.',
    },
    tags: ['digital fitness', 'workouts', 'yoga', 'mobility', 'remote friendly'],
    status: 'active',
    isIllustrative: true,
  },

  // G. Digital Wellness
  {
    id: 'cat-dw-habit-platform',
    name: 'Digital Wellness, Activity & Habit Platform',
    categoryId: 'digital_wellness',
    subcategory: 'Digital wellness platforms',
    shortDescription:
      'Unified mobile and web wellness portal with step/activity tracking, sleep logs, habit streaks, and team challenges.',
    detailedDescription:
      'Provides an always-on engagement hub connecting step sync, hydration and sleep tracking, seasonal team challenges, and wellness education across distributed teams.',
    serviceType: 'digital_platform',
    deliveryModes: ['digital'],
    targetAudience: 'Entire workforce across all locations and roles',
    eligibility: 'All active employees via corporate SSO or email activation',
    coverageDetails:
      'Year-round digital platform with wearable/smartphone step integration, habit trackers, and quarterly engagement challenges.',
    usageFrequency: 'Continuous 12-month digital platform access',
    includedComponents: [
      'Activity, step, and sleep habit tracking with smartphone sync',
      'Guided micro-habit programmes (hydration, posture, movement)',
      'Company-wide or location-based voluntary step challenges',
      'Anonymised engagement dashboard for HR coordinators',
    ],
    optionalComponents: ['Custom HR communications and challenge reward catalogues'],
    exclusionsOrLimitations: [
      'Physical fitness wearable hardware is not included by default',
      'Self-tracked lifestyle metrics are non-diagnostic and voluntary',
    ],
    familyApplicability: 'employee_only',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹300 – ₹800',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative SaaS licence planning range.',
    },
    tags: [
      'digital wellness',
      'health trackers',
      'habit programmes',
      'step challenge',
      'sleep tracking',
    ],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-dw-meditation-sleep',
    name: 'Guided Meditation & Mindful Sleep App',
    categoryId: 'digital_wellness',
    subcategory: 'Meditation',
    shortDescription:
      'Self-paced mindfulness, breathwork, focus audio, and sleep-hygiene library for everyday mental calm.',
    detailedDescription:
      'A low-friction daily wellbeing resource offering short 5-to-15 minute guided meditations, breathing exercises, and wind-down sleep routines accessible anytime on mobile.',
    serviceType: 'digital_platform',
    deliveryModes: ['digital'],
    targetAudience:
      'Employees experiencing digital fatigue, irregular sleep, or daily stress',
    eligibility: 'All active employees with optional family invite',
    coverageDetails:
      'Full library of guided meditation courses, breathing drills, focus soundscapes, and sleep stories.',
    usageFrequency: 'Unlimited self-guided daily access',
    includedComponents: [
      'Guided meditation series for beginners and regular practitioners',
      'Short workday breathwork and focus resets',
      'Evening wind-down and sleep-hygiene audio tracks',
    ],
    exclusionsOrLimitations: [
      'Self-help mindfulness tool only; does not provide clinical mental health diagnosis or therapy',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹250 – ₹650',
      billingBasis: 'per employee / year (illustrative)',
      note: 'Illustrative group digital licence range.',
    },
    tags: ['meditation', 'sleep', 'mindfulness', 'breathwork', 'digital wellness'],
    status: 'active',
    isIllustrative: true,
  },

  // H. Chronic Care & Condition Management
  {
    id: 'cat-cc-diabetes-hypertension',
    name: 'Diabetes & Hypertension Support Programme',
    categoryId: 'chronic_care',
    subcategory: 'Diabetes management',
    shortDescription:
      'Structured lifestyle coaching, routine check-in tracking, and doctor follow-ups for employees opting into ongoing condition support.',
    detailedDescription:
      'Offers voluntary, confidential care coordination for employees and eligible family members already managing diabetes or hypertension, pairing habit coaching with periodic review reminders alongside their treating physician.',
    serviceType: 'condition_programme',
    deliveryModes: ['digital', 'hybrid'],
    targetAudience:
      'Voluntarily enrolled employees or dependents managing diabetes or blood pressure',
    eligibility: 'Self-enrolled adult employees and covered family members',
    coverageDetails:
      'Dedicated care-coach check-ins, nutrition and lifestyle adherence support, and periodic virtual physician reviews.',
    usageFrequency: '6-month or 12-month structured enrolment cycle',
    includedComponents: [
      'Confidential onboarding and routine adherence plan',
      'Regular lifestyle coach check-ins (diet, activity, medication reminders)',
      'Periodic virtual physician review touchpoints',
      'Condition-specific educational modules',
    ],
    optionalComponents: ['Periodic HbA1c or lipid home-collection vouchers'],
    exclusionsOrLimitations: [
      'Strictly voluntary self-enrolment; employers never receive individual condition lists',
      'Complements—does not replace—an individual’s treating specialist or emergency care',
      'Prescription medication costs and glucometer consumables excluded unless bundled separately',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹2,500 – ₹5,500',
      billingBasis: 'per enrolled participant / year (illustrative)',
      note: 'Illustrative per-enrollee range; typically billed on active opt-in enrolment.',
    },
    tags: [
      'diabetes',
      'hypertension',
      'chronic care',
      'condition management',
      'care coaching',
    ],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-cc-elder-care',
    name: 'Elder Care & Parent Wellness Coordination',
    categoryId: 'chronic_care',
    subcategory: 'Elder care support',
    shortDescription:
      'Dedicated care manager support for employees’ senior parents covering doctor coordination, home visits, and wellness check-ins.',
    detailedDescription:
      'Reduces caregiver stress for working professionals by giving senior parents a single point of coordination for appointment scheduling, home diagnostic pickups, medication reminders, and periodic wellbeing calls.',
    serviceType: 'condition_programme',
    deliveryModes: ['hybrid', 'home_collection', 'digital'],
    targetAudience:
      'Employees supporting ageing parents living together or in another city',
    eligibility: 'Nominated senior parents/in-laws of active employees',
    coverageDetails:
      'Care coordinator check-ins, doctor/lab booking assistance, and coordinated non-emergency home-care referrals.',
    usageFrequency: 'Ongoing annual care-navigation membership',
    includedComponents: [
      'Dedicated elder-care coordinator phone/WhatsApp check-ins',
      'Assistance booking teleconsultations and home lab collections',
      'Quarterly family care summary shared with authorised family member',
    ],
    optionalComponents: [
      'Scheduled in-home nurse or physiotherapist visits (city-dependent)',
    ],
    exclusionsOrLimitations: [
      'On-ground home-visit availability depends on city coverage',
      'Not an emergency ambulance or ICU service',
      'Third-party hospitalisation, medicines, and medical equipment billed separately',
    ],
    familyApplicability: 'employee_and_dependents',
    locationApplicability: 'multi_city_network',
    indicativePrice: {
      rangeLabel: '₹2,000 – ₹4,800',
      billingBasis: 'per enrolled parent / year (illustrative)',
      note: 'Illustrative membership range excluding clinical consumables.',
    },
    tags: [
      'elder care',
      'parents',
      'senior wellness',
      'family support',
      'care coordination',
    ],
    status: 'active',
    isIllustrative: true,
  },

  // I. Preventive & Workplace Wellness
  {
    id: 'cat-pw-onsite-health-camp',
    name: 'On-Site Workplace Health Camp',
    categoryId: 'preventive_workplace',
    subcategory: 'Workplace health camps',
    shortDescription:
      'Coordinated office health camp offering vital checks, basic screenings, and clinician wellness booths at client premises.',
    detailedDescription:
      'High-visibility preventive health drive hosted inside corporate offices or plant sites to encourage broad participation in basic biometric screenings (BP, BMI, blood sugar), ergonomics checks, or eye/dental screenings.',
    serviceType: 'workplace_event',
    deliveryModes: ['onsite'],
    targetAudience:
      'Office, manufacturing, and operational teams with concentrated site headcount',
    eligibility: 'All employees present at the participating office or facility',
    coverageDetails:
      'Half-day or full-day on-site clinician team setup with pre-event communication templates and confidential participant slips.',
    usageFrequency: 'Annual or semi-annual workplace event per location',
    includedComponents: [
      'On-site clinician and phlebotomy/screening booth setup',
      'Basic vitals and selected point-of-care screening checks',
      'Employee booking sheet and pre-event communication kit',
      'Confidential individual feedback card for each participant',
    ],
    optionalComponents: [
      'On-site eye check-up, dental screening, or ergonomic posture station',
    ],
    exclusionsOrLimitations: [
      'Requires dedicated quiet room(s), power, and minimum site participation feasibility',
      'Remote or absent employees require an alternate home-collection or centre option',
      'Illustrative pricing depends on location count, test menu, and site headcount (custom scoped)',
    ],
    familyApplicability: 'employee_only',
    locationApplicability: 'client_premises',
    tags: [
      'health camp',
      'onsite',
      'workplace wellness',
      'preventive campaign',
      'biometrics',
    ],
    status: 'active',
    isIllustrative: true,
  },
  {
    id: 'cat-pw-awareness-webinars',
    name: 'Preventive Health Webinars & Awareness Campaigns',
    categoryId: 'preventive_workplace',
    subcategory: 'Webinars',
    shortDescription:
      'Structured annual calendar of live expert webinars, thematic health drives, and digital awareness toolkits.',
    detailedDescription:
      'Keeps corporate wellness visible all year round through live interactive sessions on preventive care, ergonomics, nutrition, women’s health, financial-stress balance, and seasonal health campaigns.',
    serviceType: 'workplace_event',
    deliveryModes: ['digital', 'hybrid'],
    targetAudience: 'All employees across head office, regional sites, and remote teams',
    eligibility:
      'Open access for all employees (and optionally families for selected sessions)',
    coverageDetails:
      'Live moderated expert sessions with interactive Q&A, recording access, and monthly awareness posters/newsletters.',
    usageFrequency: 'Monthly or quarterly thematic sessions (4 – 12 per year)',
    includedComponents: [
      'Live 60-minute expert-led interactive webinars',
      'Thematic monthly digital awareness toolkits for HR distribution',
      'Anonymous live Q&A moderation',
    ],
    optionalComponents: ['Regional language sessions for operational sites'],
    exclusionsOrLimitations: [
      'General health awareness only; presenters do not offer individual clinical diagnoses during webinars',
    ],
    familyApplicability: 'optional_family_addon',
    locationApplicability: 'pan_india_digital',
    indicativePrice: {
      rangeLabel: '₹15,000 – ₹45,000',
      billingBasis: 'per live webinar / campaign series (illustrative)',
      note: 'Illustrative organisation-level event range, independent of headcount.',
    },
    tags: [
      'webinars',
      'health awareness',
      'preventive campaigns',
      'ergonomics',
      'education',
    ],
    status: 'active',
    isIllustrative: true,
  },
];
