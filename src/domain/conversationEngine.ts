import { CURATOR_WELCOME_MESSAGE } from '../data/conversation';
import type {
  ConversationEngine,
  ConversationMessage,
  ConversationReply,
  ConversationTopic,
} from '../types/conversation';
import { sanitizeText } from './inputValidation';

type FollowUpIntent = 'elaborate' | 'implementation' | 'options' | 'benefits';

type DomainTopic =
  | 'workforce_goals'
  | 'budget'
  | 'preventive'
  | 'healthcare_access'
  | 'fitness'
  | 'mental_wellness'
  | 'nutrition'
  | 'duration'
  | 'existing_programme'
  | 'journey';

interface TopicRule {
  readonly topic: ConversationTopic;
  readonly keywords: readonly RegExp[];
  readonly buildResponse: (context: ResponseContext) => string;
}

interface ResponseContext {
  readonly previousTopics: readonly ConversationTopic[];
}

const DOMAIN_TOPICS = new Set<ConversationTopic>([
  'workforce_goals',
  'budget',
  'preventive',
  'healthcare_access',
  'fitness',
  'mental_wellness',
  'nutrition',
  'duration',
  'existing_programme',
  'journey',
]);

const PRIVACY_PATTERNS = [
  /\b(medical record|diagnosis|patient|prescription|chronic disease of|employee named|ssn|aadhaar|health record)\b/i,
];

const ASSESSMENT_BOUNDARY_PATTERNS = [
  /\b(upload excel|excel sheet|mis report|spreadsheet|exact quote|final price|exact pricing|cost per employee quote|vendor list|available providers)\b/i,
];

const FOLLOW_UP_PATTERNS: readonly {
  readonly intent: FollowUpIntent;
  readonly pattern: RegExp;
}[] = [
  {
    intent: 'implementation',
    pattern:
      /\b(how (can|do|would|should) we implement|how to (implement|roll out|launch|start)|implementation|rollout steps)\b/i,
  },
  {
    intent: 'options',
    pattern: /\b(what are the options|what options|what else can we|alternatives)\b/i,
  },
  {
    intent: 'benefits',
    pattern:
      /\b(explain the benefits|what are the benefits|why does (this|it) matter|key benefits|what value)\b/i,
  },
  {
    intent: 'elaborate',
    pattern:
      /^(tell me more|explain further|explain more|what else|can you elaborate|could you elaborate|please elaborate|elaborate|give me more details|more details|more info|more information|continue|go on|yes|sure|what next|what's next|whats next|next step|how do we start)\b/i,
  },
];

function isDomainTopic(topic: ConversationTopic): topic is DomainTopic {
  return DOMAIN_TOPICS.has(topic);
}

function detectFollowUpIntent(normalizedInput: string): FollowUpIntent | null {
  for (const entry of FOLLOW_UP_PATTERNS) {
    if (entry.pattern.test(normalizedInput)) {
      return entry.intent;
    }
  }
  return null;
}

function findMatchingRule(normalizedInput: string): TopicRule | undefined {
  return TOPIC_RULES.find((rule) =>
    rule.keywords.some((pattern) => pattern.test(normalizedInput)),
  );
}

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
    (currentTopic === 'fitness' ||
      currentTopic === 'mental_wellness' ||
      currentTopic === 'nutrition' ||
      currentTopic === 'healthcare_access') &&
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
    topic: 'existing_programme',
    keywords: [
      /\b(existing wellness|existing programme|existing program|existing benefits|current wellness|current benefits|current programme|current program|replace our wellness|complement our benefits|overlap)\b/i,
    ],
    buildResponse: () =>
      'Reviewing an existing corporate wellness programme is one of the smartest ways to improve value without duplicating spend. HR teams typically examine which current benefits have strong employee adoption, where coverage gaps exist (such as preventive care, OPD access, or mental wellbeing), and which perks go underused.\n\nIn upcoming phases, Wellness Bazaar will support structured review of existing benefits alongside workforce needs. Which gaps or pain points are you noticing most in your current wellness setup?',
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
      /\b(opd|outpatient|healthcare|doctor|telehealth|telemedicine|clinic|consultation|primary care|medical support)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Improving employee healthcare access and OPD benefits usually means reducing friction for everyday care—such as timely primary consultations, specialist guidance, or virtual care pathways that fit around working hours.\n\nIn a corporate programme, OPD and everyday access benefits often complement hospitalisation insurance rather than duplicating it.${buildContextBridge('healthcare_access', previousTopics)}\n\nAre you looking to complement an existing benefits plan, or exploring a fresh wellness direction?`,
  },
  {
    topic: 'mental_wellness',
    keywords: [
      /\b(mental|stress|burnout|mindfulness|counselling|counseling|therapy|emotional|resilience|sleep|anxiety|eap)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Mental wellness programmes help teams build everyday resilience, manage workload stress, and access confidential support before burnout sets in—often combining awareness sessions, manager enablement, and private counselling pathways.\n\nConfidentiality and clear leadership endorsement are typically the biggest drivers of healthy utilisation.${buildContextBridge('mental_wellness', previousTopics)}\n\nWould you like to explore implementation options for mental wellness, or see how it pairs with physical fitness and preventive care?`,
  },
  {
    topic: 'nutrition',
    keywords: [
      /\b(nutrition|diet|dietitian|dietician|eating|metabolic|weight|hydration|meal)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Corporate nutrition programmes help employees build practical, sustainable eating habits through group workshops, personalised coaching concepts, and everyday workplace nudges that support energy and metabolic health.\n\nNutrition initiatives work especially well when paired with preventive health check-ups so employees can act on general wellbeing goals.${buildContextBridge('nutrition', previousTopics)}\n\nWould you like to explore nutrition options, benefits, or how organisations roll them out alongside fitness?`,
  },
  {
    topic: 'fitness',
    keywords: [
      /\b(fitness|gym|exercise|workout|physical|activity|yoga|ergonomic|movement|steps|lifestyle)\b/i,
    ],
    buildResponse: ({ previousTopics }) =>
      `Employee fitness and active lifestyle programmes support everyday energy, musculoskeletal health and workplace sustainability—spanning flexible activity access, guided movement or yoga sessions, ergonomics, and inclusive team challenges.\n\nBecause activity preferences vary widely across roles and locations, offering flexible fitness choices tends to sustain higher participation than a single rigid perk.${buildContextBridge('fitness', previousTopics)}\n\nWould you like to explore fitness options, benefits, or how organisations implement them for hybrid teams?`,
  },
  {
    topic: 'duration',
    keywords: [
      /\b(duration|annual|quarterly|month|months|12-month|6-month|year|timeline|pilot|rollout|cadence|long-term)\b/i,
    ],
    buildResponse: () =>
      'At a conceptual level, corporate wellness programmes generally follow one of three cadences:\n• Short-term pilots or quarterly themes to test employee engagement\n• Annual (12-month) programmes aligned with HR benefits renewal cycles\n• Multi-phase roadmaps that start with core priorities and expand over time\n\nWhen structured assessment is introduced in upcoming phases, duration preferences will help shape suitable programme options. Would you like to explore the trade-offs between a focused pilot and a 12-month rhythm?',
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
      "Welcome to Wellness Bazaar! I'm a guided exploratory curator designed to help HR and corporate benefits leaders think through workforce wellness priorities—without pressure or one-size-fits-all templates.\n\nYou can ask about preventive health, everyday healthcare access, employee fitness, mental wellness, nutrition, budget framing, programme duration, or reviewing an existing wellness programme. What would you like to explore?",
  },
];

const FOLLOW_UP_RESPONSES: Record<DomainTopic, Record<FollowUpIntent, string>> = {
  fitness: {
    elaborate:
      'Expanding on employee fitness: successful corporate fitness programmes focus on inclusivity—combining beginner-friendly movement, ergonomic posture support, and flexible options that work for both office and remote staff rather than catering only to regular gym-goers. Would you like to explore fitness options, benefits, or implementation approaches?',
    options:
      'Common corporate fitness options include flexible multi-activity access, guided virtual or on-site yoga and mobility sessions, ergonomic desk assessments, and inclusive team step or movement challenges. Which of these fits your workforce style best?',
    implementation:
      'To implement employee fitness effectively, HR teams typically start with a clear launch calendar, offer both low-barrier beginner tracks and self-paced virtual options, and run quarterly engagement themes so participation stays steady beyond month one.',
    benefits:
      'Key benefits of structured employee fitness include improved daily energy, reduced sedentary fatigue and ergonomic strain, stronger cross-team camaraderie during shared challenges, and visible reinforcement of a supportive workplace culture.',
  },
  preventive: {
    elaborate:
      'Expanding on preventive health: HR teams typically evaluate how easy it is for employees to schedule check-ups (home sample collection, nearby centres, or on-site camps), how communication drives participation, and how follow-up education turns awareness into sustained healthy habits.',
    options:
      'Preventive health options generally span baseline annual health check-ups, age- or lifestyle-relevant screening themes, periodic health-risk awareness sessions, and structured post-screening guidance. Would you like to see how preventive care pairs with budget framing or OPD benefits?',
    implementation:
      'Implementing preventive health smoothly usually starts with aligning check-up windows to a convenient calendar period, removing booking friction for distributed teams, and sending clear, privacy-reassuring reminders that individual results remain confidential.',
    benefits:
      'The core benefits of preventive health programmes are earlier awareness of avoidable health risks, lower disruption from preventable illness, and meaningful long-term care value that employees appreciate across all career stages.',
  },
  mental_wellness: {
    elaborate:
      'Expanding on mental wellness: high-trust programmes combine proactive skill-building (stress management, sleep hygiene, boundary setting) with private, stigma-free access to confidential support when employees face personal or work pressures.',
    options:
      'Mental wellness options typically include confidential one-to-one counselling pathways, guided mindfulness or stress-resilience workshops, manager training on recognising burnout early, and self-paced digital wellbeing tools.',
    implementation:
      'Implementing mental wellness works best when leadership normalises participation, confidentiality is communicated repeatedly and transparently, and managers are equipped to signpost support without prying into personal health details.',
    benefits:
      'Benefits of prioritising mental wellness include healthier workload resilience, reduced burnout risk, stronger psychological safety, and improved focus and retention across high-pressure teams.',
  },
  nutrition: {
    elaborate:
      'Expanding on corporate nutrition: practical programmes avoid restrictive dieting and instead focus on everyday workplace realities—sustaining afternoon energy, managing shift or travel meals, and supporting long-term metabolic wellbeing.',
    options:
      'Nutrition options often include interactive group workshops on everyday meal planning, optional one-to-one dietitian consultations, healthier pantry or cafeteria cues, and themed quarterly nutrition challenges.',
    implementation:
      'To implement nutrition initiatives smoothly, HR teams often pair short, practical lunch-and-learn sessions with optional personalised guidance and align themes with annual preventive health drives.',
    benefits:
      'Benefits of workplace nutrition support include steadier workday energy, practical everyday habits employees can share with their households, and strong synergy with preventive health and fitness goals.',
  },
  healthcare_access: {
    elaborate:
      'Expanding on employee healthcare access and OPD benefits: organisations look closely at where employees face friction in day-to-day care—such as waiting times for routine consultations, out-of-pocket outpatient expenses, or finding trusted care in hybrid and multi-city setups.',
    options:
      'Healthcare access and OPD options commonly include virtual primary doctor consultations, specialist tele-consult pathways, structured outpatient care allowances, and convenient diagnostic booking support.',
    implementation:
      'Implementing healthcare access benefits effectively requires simple onboarding guides so employees know how to access care before they need it, plus clear framing of how OPD benefits complement existing hospitalisation cover.',
    benefits:
      'Key benefits of stronger healthcare access and OPD coverage include faster resolution of routine health concerns, lower out-of-pocket stress for employees, and tangible year-round value beyond emergency-only insurance.',
  },
  budget: {
    elaborate:
      'Expanding on budget framing: HR teams often separate "core universal benefits" (broadly relevant essentials like preventive care or everyday healthcare access) from "elective wellbeing choices" so funds concentrate on high-utilisation pillars rather than unused perks.',
    options:
      'Budget-structuring options include starting with one high-impact core pillar, adopting a tiered benefit framework across priorities, or phasing additional wellbeing modules across quarters as engagement proves out. Note that live pricing and quotes will be introduced in later phases.',
    implementation:
      'To implement a budget-aligned wellness strategy, start by ranking your top two workforce priorities, identifying any overlap with existing benefits, and defining clear success indicators before entering formal package comparison in upcoming phases.',
    benefits:
      'Clear budget alignment prevents fragmented vendor spend, makes internal finance approvals smoother, and directs wellness investment toward programmes employees genuinely use.',
  },
  duration: {
    elaborate:
      'Expanding on programme duration: a focused 3-to-6 month pilot lets HR validate participation patterns quickly, whereas a 12-month annual programme gives enough runway to weave preventive check-ups, seasonal themes, and continuous lifestyle habits into the company calendar.',
    options:
      'Duration options typically include a quarterly pilot to test demand, an annual 12-month cycle synced with benefits renewals, or a phased multi-quarter rollout that introduces one core wellness pillar at a time.',
    implementation:
      'When implementing a 12-month or phased wellness timeline, HR teams usually anchor Q1 with launch awareness and preventive check-ups, Q2–Q3 with fitness, nutrition, or mental resilience themes, and Q4 with participation review ahead of renewal.',
    benefits:
      'Choosing an intentional programme duration prevents one-off launch fatigue, aligns wellness communication with existing HR milestones, and gives leadership clear checkpoints to refine inclusions over time.',
  },
  existing_programme: {
    elaborate:
      'Expanding on existing wellness programmes: a structured review looks at three lenses—what employees actively use today, where duplicate perks are quietly consuming budget, and which emerging workforce needs (such as mental wellbeing or OPD access) remain underserved.',
    options:
      'When evolving an existing programme, organisations generally choose between consolidating overlapping vendors, keeping high-value core insurance while adding targeted wellness pillars, or refreshing engagement around underused benefits.',
    implementation:
      'To build smoothly on an existing programme, start by listing current benefit categories at a high level and identifying top employee feedback themes—which will feed directly into the structured benefits analysis stage in upcoming phases.',
    benefits:
      'Evaluating your existing programme before adding new services avoids duplicate spend, preserves benefits employees already trust, and targets new investment precisely where gaps exist.',
  },
  workforce_goals: {
    elaborate:
      'Expanding on workforce wellness goals: clarifying whether your top objective is everyday energy, preventive health awareness, stress resilience, or consolidating scattered perks gives every later curation decision a clear compass.',
    options:
      'Organisations typically organise comprehensive wellness around four core pillars: preventive health, everyday healthcare/OPD access, physical fitness and nutrition, and mental wellbeing. Which pillar would you like to explore next?',
    implementation:
      'Translating broad wellness goals into action works best in stages: align on priority themes in this exploratory conversation, then carry those priorities into structured assessment, comparison, and customisation in upcoming phases.',
    benefits:
      'Starting from clear workforce goals ensures your wellness programme reflects real employee needs rather than generic checklists—driving stronger participation and measurable organisational value.',
  },
  journey: {
    elaborate:
      'Expanding on the Wellness Bazaar journey: each stage builds cleanly on the last—starting with open exploration here in Converse, then moving into structured workforce assessment, benefits analysis, curated options, side-by-side comparison, customisation, and an indicative quote in upcoming phases.',
    options:
      'Right now in Step 1 (Converse), you can explore preventive health, fitness, mental wellness, nutrition, OPD/healthcare access, budget framing, programme duration, or existing programme gaps.',
    implementation:
      'You can prepare for upcoming phases simply by talking through your organisation’s high-level wellness priorities here—no spreadsheets or structured forms are required during this exploratory stage.',
    benefits:
      'Following a structured seven-step curation journey replaces ad-hoc vendor outreach with a transparent, repeatable path from initial HR goals to a well-fitted corporate wellness proposal.',
  },
};

function resolveActiveDomainTopic(
  history: readonly ConversationMessage[],
): DomainTopic | undefined {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const message = history[i];
    if (message?.role === 'assistant' && message.topic && isDomainTopic(message.topic)) {
      return message.topic;
    }
  }
  return undefined;
}

function countConsecutiveFollowUps(
  history: readonly ConversationMessage[],
  activeTopic: DomainTopic,
): number {
  let count = 0;
  for (let i = history.length - 1; i >= 0; i -= 1) {
    const message = history[i];
    if (message?.role !== 'assistant') {
      continue;
    }
    if (message.topic === activeTopic) {
      count += 1;
    } else {
      break;
    }
  }
  return count;
}

const ROTATING_FOLLOW_UP_INTENTS: readonly FollowUpIntent[] = [
  'elaborate',
  'options',
  'implementation',
  'benefits',
];

function buildContextualFollowUp(
  intent: FollowUpIntent,
  activeTopic: DomainTopic | undefined,
  history: readonly ConversationMessage[],
): ConversationReply {
  if (!activeTopic) {
    return {
      topic: 'intro',
      content:
        'Happy to keep exploring! Share a topic you would like to focus on—such as employee fitness, preventive health, mental wellness, nutrition, OPD and healthcare access, budget framing, programme duration, or reviewing an existing wellness programme.',
    };
  }

  let selectedIntent = intent;
  if (intent === 'elaborate') {
    const priorTurnsOnTopic = countConsecutiveFollowUps(history, activeTopic);
    const rotationIndex =
      Math.max(0, priorTurnsOnTopic - 1) % ROTATING_FOLLOW_UP_INTENTS.length;
    selectedIntent = ROTATING_FOLLOW_UP_INTENTS[rotationIndex] ?? 'elaborate';
  }

  return {
    topic: activeTopic,
    content: FOLLOW_UP_RESPONSES[activeTopic][selectedIntent],
  };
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

    const activeTopic = resolveActiveDomainTopic(history);
    const matchedRule = findMatchingRule(normalizedInput);
    const followUpIntent = detectFollowUpIntent(normalizedInput);

    // If the user asks a contextual follow-up (e.g. "Tell me more", "How can we implement this?",
    // "What are the options?", "Explain the benefits") without switching to a new explicit topic,
    // continue the active preceding topic.
    if (
      followUpIntent !== null &&
      (matchedRule === undefined || matchedRule.topic === 'intro')
    ) {
      return buildContextualFollowUp(followUpIntent, activeTopic, history);
    }

    if (matchedRule) {
      return {
        topic: matchedRule.topic,
        content: matchedRule.buildResponse({ previousTopics: assistantTopics }),
      };
    }

    return {
      topic: 'unsupported',
      content:
        "I'm currently focused on exploratory corporate wellness conversations and don't have live data or external integrations connected for that request.\n\nI can help you talk through workforce wellness goals, employee fitness, preventive health, mental wellness, nutrition, OPD and healthcare access, budget framing, programme duration, or existing wellness programmes. Which topic would you like to explore?",
    };
  },
};
