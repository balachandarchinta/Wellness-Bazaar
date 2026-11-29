export type MessageRole = 'assistant' | 'user';

export type ConversationTopic =
  | 'welcome'
  | 'intro'
  | 'workforce_goals'
  | 'budget'
  | 'preventive'
  | 'healthcare_access'
  | 'fitness'
  | 'mental_wellness'
  | 'nutrition'
  | 'duration'
  | 'existing_programme'
  | 'journey'
  | 'assessment_boundary'
  | 'privacy_boundary'
  | 'unsupported';

export interface ConversationMessage {
  readonly id: string;
  readonly role: MessageRole;
  readonly content: string;
  readonly topic?: ConversationTopic;
  readonly createdAt: string;
}

export interface ConversationReply {
  readonly content: string;
  readonly topic: ConversationTopic;
}

/**
 * Replaceable contract for the conversational curation engine.
 * Phase 2 uses a deterministic local implementation; later phases can swap in
 * an API-backed engine without rewriting the workspace UI.
 */
export interface ConversationEngine {
  readonly id: string;
  createWelcomeMessage(): ConversationMessage;
  generateReply(
    userInput: string,
    history: readonly ConversationMessage[],
  ): ConversationReply;
}

export type VoiceInputStatus = 'unsupported' | 'idle' | 'listening' | 'error';

export type SpeechOutputStatus = 'unsupported' | 'idle' | 'speaking';
