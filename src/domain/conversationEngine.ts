import { CURATOR_WELCOME_MESSAGE } from '../data/conversation';
import type {
  ConversationEngine,
  ConversationMessage,
  ConversationReply,
  ConversationTopic,
} from '../types/conversation';
import { sanitizeText } from './inputValidation';

interface TopicRule {
  readonly topic: ConversationTopic;
  readonly keywords: readonly RegExp[];
  readonly buildResponse: (context: ResponseContext) => string;
}

interface ResponseContext {
  readonly normalizedInput: string;
  readonly previousTopics: readonly ConversationTopic[];
  readonly lastAssistantTopic: ConversationTopic | undefined;
}

const FOLLOW_UP_PHRASES =
  /^(tell me more|more details|continue|go on|yes|sure|what next|what's next|whats next|next step|how do we start|explain more)\b/i;

const PRIVACY_PATTERNS = [
  /\b(medical record|diagnosis|patient|prescription|chronic disease of|employee named|ssn|aadhaar|health record)\b/i,
];

const ASSESSMENT_BOUNDARY_PATTERNS = [
  /\b(upload excel|excel sheet|mis report|spreadsheet|exact quote|final price|exact pricing|cost per employee|headcount is|we have \d+ employees|age distribution|vendor list|available providers)\b/i,
];

function buildContextBridge(
  currentTopic: ConversationTopic,
  previousTopics: readonly ConversationTopic[],
): string {
  const alreadyCovered = new Set(previousTopics);

  if (currentTopic === 'budget' && alreadyCovered.has('preventive')) {
    return '\n\nBuilding on your earlier interest in preventive health, we can keep preventive screenings as a core priority while shaping budget guardrails in the upcoming assessment stage.';
  }

  if (currentTopic === 'preventive' && alreadyCovered.has('budget')) {
    return '\n\nSince budget alignment is already on your radar, preventive health is often structured in tiers so organisations can prioritise high-impact screenings first.';
  }

  if (
    (currentTopic === 'lifestyle_fitness' || currentTopic === 'healthcare_access') &&
    alreadyCovered.has('workforce_goals')
  ) {
    return '\n\nCombining this with your broader workforce wellbeing goals will make it much easier to balance programme inclusions when we move into structured assessment in a later phase.';
  }

  return '';
}

const TOPIC_RULES: readonly TopicRule[] = [
  {
    topic: 'privacy_boundary',
    keywords: PRIVACY_PATTERNS,
    buildResponse: () =>
      'To protect employee privacy, please avoid sharing identifiable medical records or individual health conditions here.\n\nWellness Bazaar focuses on organisation-level wellness priorities—such as preventive care, healthcare access, lifestyle support and budget alignment. Which broad wellness theme would you like to explore for your team?',
  },
  {
    topic: 'assessment_boundary',
    keywords: ASSESSMENT_BOUNDARY_PATTERNS,
    buildResponse: () =>
      'Right now we are in the exploratory conversation stage—structured workforce assessments, spreadsheet analysis, live provider catalogues and indicative pricing will be introduced in later phases of Wellness Bazaar.\n\nDuring this conversation, I can help you clarify your high-level wellness goals, preventive vs. lifestyle priorities, programme duration concepts, or how the seven-step curation journey works. What would you like to explore first?',
  },
  {
    topic: 'budget',
    keywords: [/\b(budget|cost|spend|affordable|investment|commercial|expensive)\b/i],
    buildResponse: ({ previousTopics }) =>
      `Designing within a clear budget is central to sustainable corporate wellness. Organisations typically approach budget framing by separating essential baseline support (such as preventive care or accessible consultations) from optional lifestyle perks so spend stays focused on what employees actually use.\n\nWhile this exploratory stage does not calculate live prices or formal quotations yet, clarifying which outcomes matter most helps prepare for budget-aligned programme comparison later.${buildContextBridge('budget', previousTopics)}\n\nAre you leaning toward preventive health, everyday healthcare access, or lifestyle and mental wellbeing as your starting priority?`,
  },
  {
    topic: 'preventive',
    keywords: [
      /\b(preventive|preventative|screening|checkup|check-up|health check|early detection|diagnostics)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Preventive health programmes focus on proactive wellbeing—helping teams catch health risks early through periodic check-ups, screenings and guided follow-up habits rather than reacting only when illness occurs.\n\nHR leaders often pair preventive initiatives with communication and easy scheduling so participation stays strong across hybrid or distributed teams.${buildContextBridge('preventive', previousTopics)}\n\nWould you like to explore how preventive care fits alongside everyday healthcare access or lifestyle wellness?`,
  },
  {
    topic: 'healthcare_access',
    keywords: [
      /\b(healthcare|doctor|telehealth|telemedicine|clinic|consultation|opd|primary care|medical support)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Improving employee healthcare access usually means reducing friction for everyday care—such as timely primary consultations, specialist guidance, or virtual care pathways that fit around working hours.\n\nIn a corporate programme, access benefits often complement existing insurance rather than duplicating it.${buildContextBridge('healthcare_access', previousTopics)}\n\nAre you looking to complement an existing benefits plan, or exploring a fresh wellness direction?`,
  },
  {
    topic: 'lifestyle_fitness',
    keywords: [
      /\b(lifestyle|fitness|gym|exercise|nutrition|mental|stress|burnout|mindfulness|yoga|ergonomic|sleep)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Lifestyle, fitness and mental wellbeing programmes support day-to-day energy, resilience and workplace sustainability—spanning areas like physical activity, stress management, nutrition coaching and ergonomics.\n\nBecause workforce preferences vary widely, flexible lifestyle pillars tend to achieve stronger engagement than a single rigid perk.${buildContextBridge('lifestyle_fitness', previousTopics)}\n\nWould you like to discuss how organisations balance lifestyle benefits with preventive health or programme duration?`,
  },
  {
    topic: 'duration',
    keywords: [
      /\b(duration|annual|quarterly|month|months|year|timeline|pilot|rollout|cadence|long-term)\b/i,
    ],
    buildResponse: () =>
      'At a conceptual level, corporate wellness programmes generally follow one of three cadences:\n• Short-term pilots or quarterly themes to test employee engagement\n• Annual programmes aligned with HR benefits renewal cycles\n• Multi-phase roadmaps that start with core priorities and expand over time\n\nWhen structured assessment is introduced in upcoming phases, duration preferences will help shape suitable programme options. Are you thinking about a focused starting initiative or a year-round wellness rhythm?',
  },
  {
    topic: 'journey',
    keywords: [
      /\b(how it works|journey|process|steps|workflow|next phase|assessment|curation process)\b/i,
    ],
    buildResponse: () =>
      'Wellness Bazaar is structured around a seven-step journey:\n1. Converse — Explore goals and priorities here\n2. Assess — Capture structured workforce needs and priorities (upcoming)\n3. Analyse — Review scenarios and existing benefits context (upcoming)\n4. Curate — Identify aligned programme options (upcoming)\n5. Compare — Weigh trade-offs side by side (upcoming)\n6. Customise — Refine benefits and commercial options (upcoming)\n7. Quote — Generate a structured wellness proposal (upcoming)\n\nRight now we are in Step 1 (Converse). Which wellness goal would you like to talk through first?',
  },
  {
    topic: 'workforce_goals',
    keywords: [
      /\b(improve employee wellness|comprehensive|corporate wellness|wellbeing|workforce|employees|morale|engagement|retention|productivity|healthy team)\b/i,
    ],
    buildResponse: () =>
      'Building a thoughtful corporate wellness programme starts with clarifying what a healthier workforce looks like for your organisation—whether that means boosting everyday energy, strengthening preventive care, supporting mental resilience, or bringing fragmented perks into one cohesive plan.\n\nMost HR teams begin by exploring one of four lenses: preventive health, healthcare access, lifestyle and mental wellbeing, or budget-aligned programme scope.\n\nWhich of those areas feels most relevant to your organisation right now?',
  },
  {
    topic: 'intro',
    keywords: [
      /\b(hello|hi|hey|good morning|good afternoon|who are you|what is wellness bazaar|what can you do|help)\b/i,
    ],
    buildResponse: () =>
      "Welcome to Wellness Bazaar! I'm a guided exploratory curator designed to help HR and corporate benefits leaders think through workforce wellness priorities—without pressure or one-size-fits-all templates.\n\nYou can ask about preventive health, everyday healthcare access, lifestyle and fitness wellbeing, budget framing, programme duration, or how the seven-step curation journey works. What would you like to explore?",
  },
];

function buildContextualFollowUp(
  lastTopic: ConversationTopic | undefined,
): ConversationReply {
  switch (lastTopic) {
    case 'budget':
      return {
        topic: 'journey',
        content:
          'A helpful next step after framing budget priorities is deciding which benefit pillar matters most—preventive health, healthcare access, or lifestyle wellbeing. In the upcoming assessment phase, those priorities will help narrow down programme tiers cleanly. Which pillar would you like to explore next?',
      };
    case 'preventive':
      return {
        topic: 'preventive',
        content:
          'To explore preventive health further, HR teams often consider accessibility (on-site vs. convenient remote/centre options), communication cadence, and how screenings tie into ongoing lifestyle support. Would you like to compare preventive focus with everyday healthcare access or budget considerations?',
      };
    case 'healthcare_access':
      return {
        topic: 'healthcare_access',
        content:
          'When thinking about healthcare access, key questions are whether your workforce is primarily office-based, hybrid, or distributed, and where employees currently experience friction getting routine care. Would you like to explore lifestyle wellbeing or programme duration next?',
      };
    case 'lifestyle_fitness':
      return {
        topic: 'lifestyle_fitness',
        content:
          'Many organisations pair lifestyle and mental wellbeing initiatives with quarterly engagement moments so participation stays active beyond launch month. Would you like to look at programme duration concepts or budget framing next?',
      };
    case 'workforce_goals':
      return {
        topic: 'journey',
        content:
          'From clarifying high-level goals in this exploratory conversation, the natural transition is into the future Assessment phase—where structured priorities, budget guardrails and existing benefits context come together. Before then, would you like to explore preventive health, healthcare access, or budget framing?',
      };
    default:
      return {
        topic: 'intro',
        content:
          'Happy to keep exploring! You can ask about workforce wellness goals, preventive health, employee healthcare access, lifestyle and fitness programmes, budget framing, programme duration, or how the Wellness Bazaar curation journey works.',
      };
  }
}

let messageSequence = 0;

function createMessageId(prefix: 'assistant' | 'user'): string {
  messageSequence += 1;
  return `${prefix}-${String(messageSequence)}-${String(Date.now())}`;
}

export function createConversationMessage(
  role: 'assistant' | 'user',
  content: string,
  topic?: ConversationTopic,
): ConversationMessage {
  return {
    id: createMessageId(role),
    role,
    content,
    ...(topic ? { topic } : {}),
    createdAt: new Date().toISOString(),
  };
}

/**
 * Deterministic, session-only conversation engine for Phase 2.
 * Produces transparent mock responses without external AI or API dependencies.
 */
export const localConversationEngine: ConversationEngine = {
  id: 'local-deterministic-v1',

  createWelcomeMessage(): ConversationMessage {
    return createConversationMessage('assistant', CURATOR_WELCOME_MESSAGE, 'welcome');
  },

  generateReply(
    userInput: string,
    history: readonly ConversationMessage[],
  ): ConversationReply {
    const normalizedInput = sanitizeText(userInput);

    const assistantTopics = history
      .filter(
        (message): message is ConversationMessage & { topic: ConversationTopic } =>
          message.role === 'assistant' && message.topic !== undefined,
      )
      .map((message) => message.topic);

    const lastAssistantTopic = assistantTopics[assistantTopics.length - 1];

    if (FOLLOW_UP_PHRASES.test(normalizedInput)) {
      return buildContextualFollowUp(lastAssistantTopic);
    }

    const context: ResponseContext = {
      normalizedInput,
      previousTopics: assistantTopics,
      lastAssistantTopic,
    };

    for (const rule of TOPIC_RULES) {
      if (rule.keywords.some((pattern) => pattern.test(normalizedInput))) {
        return {
          topic: rule.topic,
          content: rule.buildResponse(context),
        };
      }
    }

    return {
      topic: 'unsupported',
      content:
        "I'm currently focused on exploratory corporate wellness conversations and don't have live data or external integrations connected for that request.\n\nI can help you talk through workforce wellness goals, preventive health, employee healthcare access, lifestyle and fitness wellbeing, budget framing, programme duration, or how the seven-step Wellness Bazaar journey works. Which topic would you like to explore?",
    };
  },
};
