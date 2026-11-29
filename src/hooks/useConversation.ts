import { useCallback, useState } from 'react';
import {
  createConversationMessage,
  localConversationEngine,
} from '../domain/conversationEngine';
import { validateRequiredText } from '../domain/inputValidation';
import type { ConversationEngine, ConversationMessage } from '../types/conversation';

const MAX_MESSAGE_LENGTH = 800;

interface UseConversationOptions {
  readonly engine?: ConversationEngine;
  readonly onAssistantMessage?: (message: ConversationMessage) => void;
}

export interface UseConversationResult {
  readonly messages: readonly ConversationMessage[];
  readonly draft: string;
  readonly validationError: string | null;
  readonly hasUserMessages: boolean;
  readonly setDraft: (nextDraft: string) => void;
  readonly appendVoiceTranscript: (transcript: string) => void;
  readonly submitMessage: (overrideText?: string) => boolean;
  readonly resetConversation: () => void;
}

export function useConversation({
  engine = localConversationEngine,
  onAssistantMessage,
}: UseConversationOptions = {}): UseConversationResult {
  const [messages, setMessages] = useState<readonly ConversationMessage[]>(() => [
    engine.createWelcomeMessage(),
  ]);
  const [draft, setDraftState] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const setDraft = useCallback((nextDraft: string) => {
    setDraftState(nextDraft);
    setValidationError(null);
  }, []);

  const appendVoiceTranscript = useCallback((transcript: string) => {
    setDraftState((current) => {
      const trimmedCurrent = current.trim();
      return trimmedCurrent.length > 0 ? `${trimmedCurrent} ${transcript}` : transcript;
    });
    setValidationError(null);
  }, []);

  const submitMessage = useCallback(
    (overrideText?: string): boolean => {
      const candidate = overrideText ?? draft;
      const validation = validateRequiredText(candidate, {
        label: 'Message',
        minLength: 1,
        maxLength: MAX_MESSAGE_LENGTH,
      });

      if (!validation.ok) {
        setValidationError(validation.error);
        return false;
      }

      const userMessage = createConversationMessage('user', validation.value);
      const reply = engine.generateReply(validation.value, messages);
      const assistantMessage = createConversationMessage(
        'assistant',
        reply.content,
        reply.topic,
      );

      setMessages((current) => [...current, userMessage, assistantMessage]);
      setDraftState('');
      setValidationError(null);
      onAssistantMessage?.(assistantMessage);
      return true;
    },
    [draft, engine, messages, onAssistantMessage],
  );

  const resetConversation = useCallback(() => {
    setMessages([engine.createWelcomeMessage()]);
    setDraftState('');
    setValidationError(null);
  }, [engine]);

  const hasUserMessages = messages.some((message) => message.role === 'user');

  return {
    messages,
    draft,
    validationError,
    hasUserMessages,
    setDraft,
    appendVoiceTranscript,
    submitMessage,
    resetConversation,
  };
}
