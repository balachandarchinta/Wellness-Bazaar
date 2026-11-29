import { useCallback, useEffect, useState } from 'react';
import type { SpeechOutputStatus } from '../types/conversation';
import {
  cancelBrowserSpeech,
  isSpeechSynthesisSupported,
} from '../utils/speechSynthesis';

export interface UseSpeechOutputResult {
  readonly isSupported: boolean;
  readonly status: SpeechOutputStatus;
  readonly autoSpeakEnabled: boolean;
  readonly speakingMessageId: string | null;
  readonly toggleAutoSpeak: () => void;
  readonly speakMessage: (messageId: string, text: string) => void;
  readonly stopSpeaking: () => void;
}

export function useSpeechOutput(): UseSpeechOutputResult {
  const isSupported = isSpeechSynthesisSupported();
  const [autoSpeakEnabled, setAutoSpeakEnabled] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);

  const stopSpeaking = useCallback(() => {
    cancelBrowserSpeech();
    setSpeakingMessageId(null);
  }, []);

  const speakMessage = useCallback(
    (messageId: string, text: string) => {
      if (!isSupported || text.trim().length === 0) {
        return;
      }

      // Stop any ongoing speech first to prevent overlapping playback
      cancelBrowserSpeech();

      try {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 1;
        utterance.onend = () => {
          setSpeakingMessageId((current) => (current === messageId ? null : current));
        };
        utterance.onerror = () => {
          setSpeakingMessageId((current) => (current === messageId ? null : current));
        };

        setSpeakingMessageId(messageId);
        window.speechSynthesis.speak(utterance);
      } catch {
        setSpeakingMessageId(null);
      }
    },
    [isSupported],
  );

  const toggleAutoSpeak = useCallback(() => {
    if (!isSupported) {
      return;
    }

    setAutoSpeakEnabled((prev) => {
      if (prev) {
        cancelBrowserSpeech();
        setSpeakingMessageId(null);
      }
      return !prev;
    });
  }, [isSupported]);

  useEffect(() => {
    return () => {
      cancelBrowserSpeech();
    };
  }, []);

  const status: SpeechOutputStatus = !isSupported
    ? 'unsupported'
    : speakingMessageId !== null
      ? 'speaking'
      : 'idle';

  return {
    isSupported,
    status,
    autoSpeakEnabled,
    speakingMessageId,
    toggleAutoSpeak,
    speakMessage,
    stopSpeaking,
  };
}
