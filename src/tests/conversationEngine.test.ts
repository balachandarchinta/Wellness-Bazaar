import { describe, expect, it } from 'vitest';
import {
  createConversationMessage,
  localConversationEngine,
} from '../domain/conversationEngine';
import type { ConversationMessage, ConversationTopic } from '../types/conversation';

function buildHistoryForPrompt(userPrompt: string): {
  history: ConversationMessage[];
  firstReply: ReturnType<typeof localConversationEngine.generateReply>;
} {
  const welcome = localConversationEngine.createWelcomeMessage();
  const userMessage = createConversationMessage('user', userPrompt);
  const firstReply = localConversationEngine.generateReply(userPrompt, [welcome]);
  const assistantMessage = createConversationMessage(
    'assistant',
    firstReply.content,
    firstReply.topic,
  );
  return {
    history: [welcome, userMessage, assistantMessage],
    firstReply,
  };
}

describe('localConversationEngine', () => {
  it('provides the introductory welcome message', () => {
    const welcome = localConversationEngine.createWelcomeMessage();

    expect(welcome.role).toBe('assistant');
    expect(welcome.topic).toBe('welcome');
    expect(welcome.content).toContain("I'm your Wellness Bazaar curator");
  });

  it('responds deterministically across core corporate wellness topics', () => {
    const welcome = [localConversationEngine.createWelcomeMessage()];

    const cases: readonly { prompt: string; expectedTopic: ConversationTopic }[] = [
      {
        prompt: 'We want to improve employee fitness.',
        expectedTopic: 'fitness',
      },
      {
        prompt: 'Help me explore preventive health programmes.',
        expectedTopic: 'preventive',
      },
      {
        prompt: 'We want to support mental wellness and reduce burnout.',
        expectedTopic: 'mental_wellness',
      },
      {
        prompt: 'Can we include employee nutrition workshops?',
        expectedTopic: 'nutrition',
      },
      {
        prompt: 'We want to explore OPD benefits and doctor consultations.',
        expectedTopic: 'healthcare_access',
      },
      {
        prompt: 'We need a wellness programme within a budget.',
        expectedTopic: 'budget',
      },
      {
        prompt: 'We want a 12-month programme.',
        expectedTopic: 'duration',
      },
      {
        prompt: 'We already have an existing wellness programme and want to review gaps.',
        expectedTopic: 'existing_programme',
      },
      {
        prompt: 'How does the curation journey work?',
        expectedTopic: 'journey',
      },
    ];

    for (const testCase of cases) {
      expect(localConversationEngine.generateReply(testCase.prompt, welcome).topic).toBe(
        testCase.expectedTopic,
      );
    }
  });

  it('retains context across all supported follow-up phrases and domain topics', () => {
    const followUpScenarios: readonly {
      initialPrompt: string;
      expectedTopic: ConversationTopic;
      followUpPhrase: string;
      expectedKeyword: RegExp;
    }[] = [
        {
          initialPrompt: 'We want to improve employee fitness.',
          expectedTopic: 'fitness',
          followUpPhrase: 'Tell me more.',
          expectedKeyword: /fitness/i,
        },
        {
          initialPrompt: 'Help me explore preventive health programmes.',
          expectedTopic: 'preventive',
          followUpPhrase: 'Explain further.',
          expectedKeyword: /preventive health/i,
        },
        {
          initialPrompt: 'Our team needs mental wellness support.',
          expectedTopic: 'mental_wellness',
          followUpPhrase: 'Can you elaborate?',
          expectedKeyword: /mental wellness/i,
        },
        {
          initialPrompt: 'We want to add nutrition coaching.',
          expectedTopic: 'nutrition',
          followUpPhrase: 'What are the options?',
          expectedKeyword: /nutrition/i,
        },
        {
          initialPrompt: 'Tell us about OPD benefits for employees.',
          expectedTopic: 'healthcare_access',
          followUpPhrase: 'Explain the benefits.',
          expectedKeyword: /OPD|healthcare access/i,
        },
        {
          initialPrompt: 'Our budget is ₹500 per employee.',
          expectedTopic: 'budget',
          followUpPhrase: 'Give me more details.',
          expectedKeyword: /budget/i,
        },
        {
          initialPrompt: 'We want a 12-month programme.',
          expectedTopic: 'duration',
          followUpPhrase: 'How can we implement this?',
          expectedKeyword: /12-month|timeline|Q1/i,
        },
        {
          initialPrompt: 'We have an existing wellness programme with low usage.',
          expectedTopic: 'existing_programme',
          followUpPhrase: 'What else?',
          expectedKeyword: /existing wellness/i,
        },
      ];

    for (const scenario of followUpScenarios) {
      const { history, firstReply } = buildHistoryForPrompt(scenario.initialPrompt);
      expect(firstReply.topic).toBe(scenario.expectedTopic);

      const followUpReply = localConversationEngine.generateReply(
        scenario.followUpPhrase,
        history,
      );

      expect(followUpReply.topic).toBe(scenario.expectedTopic);
      expect(followUpReply.content).toMatch(scenario.expectedKeyword);
      expect(followUpReply.content).not.toBe(firstReply.content);
    }
  });

  it('retains topic across consecutive follow-ups without resetting and still allows topic transitions', () => {
    const { history } = buildHistoryForPrompt(
      'We need a wellness programme within a budget.',
    );

    const firstFollowUp = localConversationEngine.generateReply('Tell me more.', history);
    expect(firstFollowUp.topic).toBe('budget');

    const updatedHistory = [
      ...history,
      createConversationMessage('user', 'Tell me more.'),
      createConversationMessage('assistant', firstFollowUp.content, firstFollowUp.topic),
    ];

    const secondFollowUp = localConversationEngine.generateReply(
      'What are the options?',
      updatedHistory,
    );
    expect(secondFollowUp.topic).toBe('budget');
    expect(secondFollowUp.content).not.toBe(firstFollowUp.content);

    // Normal progression to a new explicit topic works seamlessly and bridges prior context
    const nextTopic = localConversationEngine.generateReply(
      'Help me explore preventive health programmes.',
      updatedHistory,
    );
    expect(nextTopic.topic).toBe('preventive');
    expect(nextTopic.content).toContain('budget alignment is already on your radar');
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
