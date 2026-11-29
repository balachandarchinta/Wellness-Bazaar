import type { JourneyStep, NavItem, ValuePropositionItem } from '../types/common';

export const BRAND_INFO = {
  defaultName: 'Wellness Bazaar',
  eyebrow: 'Voice-First Corporate Wellness Curator',
  headline: 'Wellness programmes that fit your workforce.',
  tagline: 'Curate a healthier workforce. Build a wellness programme that fits.',
  supportingCopy:
    'Move beyond one-size-fits-all wellness. Discover, compare and curate programmes that align with your workforce, priorities and budget.',
} as const;

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'how-it-works', label: 'How It Works', href: '#how-it-works' },
  {
    id: 'why-wellness-bazaar',
    label: 'Why Wellness Bazaar',
    href: '#why-wellness-bazaar',
  },
];

export const JOURNEY_STEPS: readonly JourneyStep[] = [
  {
    step: 1,
    id: 'converse',
    title: 'Converse',
    description: 'Share workforce wellness goals and requirements.',
  },
  {
    step: 2,
    id: 'assess',
    title: 'Assess',
    description: 'Capture workforce needs, budget and priorities.',
  },
  {
    step: 3,
    id: 'analyse',
    title: 'Analyse',
    description: 'Evaluate workforce scenarios and relevant information.',
  },
  {
    step: 4,
    id: 'curate',
    title: 'Curate',
    description: 'Identify suitable wellness programmes and benefits.',
  },
  {
    step: 5,
    id: 'compare',
    title: 'Compare',
    description: 'Compare programme options and their trade-offs.',
  },
  {
    step: 6,
    id: 'customise',
    title: 'Customise',
    description: 'Adjust benefits and commercial options.',
  },
  {
    step: 7,
    id: 'quote',
    title: 'Quote',
    description: 'Generate a structured wellness proposal.',
  },
];

export const VALUE_PROPOSITIONS: readonly ValuePropositionItem[] = [
  {
    id: 'workforce',
    title: 'Workforce-driven wellness',
    description:
      'Designed to shape wellness priorities around your people and organisational context rather than generic, static bundles.',
  },
  {
    id: 'flexibility',
    title: 'Flexible programme curation',
    description:
      'Helps HR and benefits leaders bring together preventative care, mental wellbeing and lifestyle offerings in one cohesive structure.',
  },
  {
    id: 'budget',
    title: 'Budget-aligned solutions',
    description:
      'Built to keep commercial boundaries visible early so teams can balance employee impact with realistic budget envelopes.',
  },
  {
    id: 'comparison',
    title: 'Simplified benefit comparison',
    description:
      'Aims to present coverage options and trade-offs side by side, reducing manual back-and-forth across fragmented vendor proposals.',
  },
  {
    id: 'insights',
    title: 'Data-informed decisions',
    description:
      'Structured to help decision-makers evaluate workforce scenarios and existing benefits context before committing spend.',
  },
  {
    id: 'accessible',
    title: 'Voice-ready and inclusive',
    description:
      'Designed for natural conversational guidance while ensuring every step remains fully accessible via keyboard, mouse and touch.',
  },
];
