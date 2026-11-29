import { useCallback, useEffect, useRef, useState } from 'react';
import { sanitizeText } from '../domain/inputValidation';
import type { VoiceInputStatus } from '../types/conversation';
import {
  getSpeechRecognitionConstructor,
  isSpeechRecognitionSupported,
  mapSpeechRecognitionError,
  type SpeechRecognitionErrorEventLike,
  type SpeechRecognitionEventLike,
  type SpeechRecognitionInstance,
} from '../utils/speechRecognition';

interface UseVoiceInputOptions {
  readonly onTranscriptFinalized: (transcript: string) => void;
}

export interface UseVoiceInputResult {
  readonly isSupported: boolean;
  readonly status: VoiceInputStatus;
  readonly interimTranscript: string;
  readonly errorMessage: string | null;
  readonly startListening: () => void;
  readonly stopListening: () => void;
  readonly cancelListening: () => void;
  readonly clearError: () => void;
}

export function useVoiceInput({
  onTranscriptFinalized,
}: UseVoiceInputOptions): UseVoiceInputResult {
  const isSupported = isSpeechRecognitionSupported();
  const [status, setStatus] = useState<VoiceInputStatus>(
    isSupported ? 'idle' : 'unsupported',
  );
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const callbackRef = useRef(onTranscriptFinalized);
  const capturedAnyFinalRef = useRef(false);
  const hadErrorRef = useRef(false);
  const manualStopRef = useRef(false);

  callbackRef.current = onTranscriptFinalized;

  const cleanupRecognition = useCallback((shouldAbort: boolean) => {
    const instance = recognitionRef.current;
    if (!instance) {
      return;
    }

    instance.onstart = null;
    instance.onresult = null;
    instance.onerror = null;
    instance.onend = null;
    recognitionRef.current = null;

    if (shouldAbort) {
      try {
        instance.abort();
      } catch {
        // Ignore browser errors when aborting an already-closed recognition session
      }
    }
  }, []);

  const cancelListening = useCallback(() => {
    manualStopRef.current = true;
    setInterimTranscript('');
    cleanupRecognition(true);
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [cleanupRecognition, isSupported]);

  const stopListening = useCallback(() => {
    manualStopRef.current = true;
    const instance = recognitionRef.current;
    setInterimTranscript('');

    if (instance) {
      try {
        instance.stop();
      } catch {
        cleanupRecognition(true);
        setStatus(isSupported ? 'idle' : 'unsupported');
      }
    } else if (isSupported) {
      setStatus('idle');
    }
  }, [cleanupRecognition, isSupported]);

  const startListening = useCallback(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      setStatus('unsupported');
      setErrorMessage(
        'Voice input is not supported in this browser. You can continue using text input.',
      );
      return;
    }

    // Prevent duplicate concurrent sessions
    if (recognitionRef.current) {
      return;
    }

    setErrorMessage(null);
    setInterimTranscript('');
    capturedAnyFinalRef.current = false;
    hadErrorRef.current = false;
    manualStopRef.current = false;

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;

      recognition.onstart = () => {
        setStatus('listening');
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalSegment = '';
        let interimSegment = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const alternative = result?.[0];
          if (!result || !alternative) {
            continue;
          }

          if (result.isFinal) {
            finalSegment += ` ${alternative.transcript}`;
          } else {
            interimSegment += ` ${alternative.transcript}`;
          }
        }

        setInterimTranscript(sanitizeText(interimSegment));

        const cleanedFinal = sanitizeText(finalSegment);
        if (cleanedFinal.length > 0) {
          capturedAnyFinalRef.current = true;
          callbackRef.current(cleanedFinal);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        hadErrorRef.current = true;
        setInterimTranscript('');
        if (manualStopRef.current && event.error === 'aborted') {
          setStatus('idle');
          return;
        }
        setStatus('error');
        setErrorMessage(mapSpeechRecognitionError(event.error));
      };

      recognition.onend = () => {
        cleanupRecognition(false);
        setInterimTranscript('');

        if (hadErrorRef.current) {
          return;
        }

        if (!capturedAnyFinalRef.current && !manualStopRef.current) {
          setStatus('error');
          setErrorMessage(
            'No speech was captured. Try speaking again or type your message below.',
          );
          return;
        }

        setStatus('idle');
      };

      setStatus('listening');
      recognition.start();
    } catch {
      cleanupRecognition(true);
      setStatus('error');
      setErrorMessage(
        'Unable to start voice recognition. Check microphone access or use text input.',
      );
    }
  }, [cleanupRecognition]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    if (status === 'error') {
      setStatus(isSupported ? 'idle' : 'unsupported');
    }
  }, [isSupported, status]);

  useEffect(() => {
    return () => {
      cleanupRecognition(true);
    };
  }, [cleanupRecognition]);

  return {
    isSupported,
    status,
    interimTranscript,
    errorMessage,
    startListening,
    stopListening,
    cancelListening,
    clearError,
  };
}
