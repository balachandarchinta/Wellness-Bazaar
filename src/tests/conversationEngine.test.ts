import { describe, expect, it } from 'vitest';
import {
  createConversationMessage,
  localConversationEngine,
} from '../domain/conversationEngine';

describe('localConversationEngine', () => {
  it('provides the introductory welcome message', () => {
    const welcome = localConversationEngine.createWelcomeMessage();

    expect(welcome.role).toBe('assistant');
    expect(welcome.topic).toBe('welcome');
    expect(welcome.content).toContain("I'm your Wellness Bazaar curator");
  });

  it('responds deterministically across core corporate wellness topics', () => {
    const welcome = [localConversationEngine.createWelcomeMessage()];

    expect(
      localConversationEngine.generateReply(
        'Help me explore preventive health programmes.',
        welcome,
      ).topic,
    ).toBe('preventive');

    expect(
      localConversationEngine.generateReply(
        'We need a wellness programme within a budget.',
        welcome,
      ).topic,
    ).toBe('budget');

    expect(
      localConversationEngine.generateReply(
        'How can we improve doctor and telehealth access?',
        welcome,
      ).topic,
    ).toBe('healthcare_access');

    expect(
      localConversationEngine.generateReply(
        'What lifestyle, fitness and stress programmes exist?',
        welcome,
      ).topic,
    ).toBe('lifestyle_fitness');

    expect(
      localConversationEngine.generateReply(
        'Should we run an annual programme or quarterly pilot?',
        welcome,
      ).topic,
    ).toBe('duration');

    expect(
      localConversationEngine.generateReply(
        'How does the curation journey work?',
        welcome,
      ).topic,
    ).toBe('journey');
  });

  it('uses recent conversation context for follow-ups and cross-topic bridges', () => {
    const history = [
      localConversationEngine.createWelcomeMessage(),
      createConversationMessage('user', 'Help me explore preventive health programmes.'),
      createConversationMessage('assistant', 'Preventive health response', 'preventive'),
    ];

    const followUp = localConversationEngine.generateReply('Tell me more', history);
    expect(followUp.topic).toBe('preventive');
    expect(followUp.content).toContain('preventive health');

    const crossTopic = localConversationEngine.generateReply(
      'How do we frame our budget?',
      history,
    );
    expect(crossTopic.topic).toBe('budget');
    expect(crossTopic.content).toContain('earlier interest in preventive health');
  });

  it('enforces Phase 2 privacy, assessment boundaries, and unsupported query fallbacks', () => {
    const history = [localConversationEngine.createWelcomeMessage()];

    const privacyReply = localConversationEngine.generateReply(
      'Here is a medical record for an employee',
      history,
    );
    expect(privacyReply.topic).toBe('privacy_boundary');
    expect(privacyReply.content).toContain('avoid sharing identifiable medical records');

    const boundaryReply = localConversationEngine.generateReply(
      'Can I upload excel sheet for exact pricing?',
      history,
    );
    expect(boundaryReply.topic).toBe('assessment_boundary');
    expect(boundaryReply.content).toContain('later phases');

    const unsupportedReply = localConversationEngine.generateReply(
      'What is the weather in Tokyo tomorrow?',
      history,
    );
    expect(unsupportedReply.topic).toBe('unsupported');
    expect(unsupportedReply.content).toContain('exploratory corporate wellness');
  });
});
