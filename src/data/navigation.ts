import type { FoundationPillar, NavItem, PlannedStage } from '../types/common';

export const BRAND_INFO = {
  defaultName: 'Wellness Bazaar',
  tagline: 'Curate a healthier workforce. Build a wellness programme that fits.',
  description:
    'A corporate wellness programme curator designed to help HR teams assess workforce needs, review existing benefits, explore wellness services, and assemble tailored programmes.',
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'overview', label: 'Overview', href: '#overview' },
  { id: 'foundation', label: 'Foundation', href: '#foundation' },
  { id: 'journey', label: 'Programme Journey', href: '#journey' },
];

export const FOUNDATION_PILLARS: readonly FoundationPillar[] = [
  {
    id: 'accessibility',
    title: 'Accessible by Default',
    description:
      'Semantic landmarks, keyboard navigation, high-contrast typography, and reduced-motion support. Future voice capabilities will complement—never replace—keyboard and visual controls.',
    statusLabel: 'Active in Phase 0',
  },
  {
    id: 'security',
    title: 'Security & Privacy First',
    description:
      'Zero hardcoded secrets, strict input and upload validation conventions, keyless local startup, and no personal or medical data collection in this phase.',
    statusLabel: 'Active in Phase 0',
  },
  {
    id: 'architecture',
    title: 'Modular Architecture',
    description:
      'Clear separation across UI components, layouts, pages, pure domain logic, configuration, and local mock data to keep upcoming phases testable and maintainable.',
    statusLabel: 'Active in Phase 0',
  },
  {
    id: 'verification',
    title: 'Automated Quality Gates',
    description:
      'Strict TypeScript checks, accessibility-aware ESLint rules, Prettier formatting, Vitest test suite, and self-contained Docker Compose startup.',
    statusLabel: 'Active in Phase 0',
  },
];

export const PLANNED_JOURNEY_STAGES: readonly PlannedStage[] = [
  {
    step: 1,
    id: 'assessment',
    title: 'Workforce Assessment',
    summary:
      'Capture organisational size, demographics, and wellness priorities through guided visual or voice-assisted workflows.',
  },
  {
    step: 2,
    id: 'benefits-analysis',
    title: 'Existing Benefits Review',
    summary:
      'Inspect current corporate benefits coverage to identify wellness gaps and avoid duplicate spend.',
  },
  {
    step: 3,
    id: 'catalogue',
    title: 'Wellness Service Exploration',
    summary:
      'Browse preventative care, mental health, fitness, and ergonomic offerings structured for HR decision-making.',
  },
  {
    step: 4,
    id: 'curation',
    title: 'Programme Curation & Comparison',
    summary:
      'Compare tailored wellness packages side by side and customise inclusions to fit team needs.',
  },
  {
    step: 5,
    id: 'quotation',
    title: 'Indicative Quotation',
    summary:
      'Generate clear, reviewable indicative cost summaries to support internal budgeting and approvals.',
  },
];
