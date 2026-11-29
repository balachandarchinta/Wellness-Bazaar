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

const RESTART_DELAY_MS = 150;
const MAX_CONSECUTIVE_EMPTY_RESTARTS = 5;

const PERMANENT_ERROR_CODES = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'language-not-supported',
  'network',
]);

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
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbackRef = useRef(onTranscriptFinalized);
  const isSessionActiveRef = useRef(false);
  const capturedAnyFinalRef = useRef(false);
  const hadPermanentErrorRef = useRef(false);
  const consecutiveEmptyRestartsRef = useRef(0);
  const processedResultIndexRef = useRef(0);

  callbackRef.current = onTranscriptFinalized;

  const clearRestartTimer = useCallback(() => {
    if (restartTimerRef.current !== null) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
  }, []);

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

  const launchRecognitionInstance = useCallback(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor || !isSessionActiveRef.current) {
      return;
    }

    // Ensure only a single recognition instance is active at any time
    if (recognitionRef.current) {
      return;
    }

    processedResultIndexRef.current = 0;

    try {
      const recognition = new SpeechRecognitionCtor();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognitionRef.current = recognition;

      let receivedFinalInThisRun = false;

      recognition.onstart = () => {
        if (isSessionActiveRef.current) {
          setStatus('listening');
        }
      };

      recognition.onresult = (event: SpeechRecognitionEventLike) => {
        let finalSegment = '';
        let interimSegment = '';
        const startIndex = Math.max(event.resultIndex, processedResultIndexRef.current);

        for (let i = startIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const alternative = result?.[0];
          if (!result || !alternative) {
            continue;
          }

          if (result.isFinal) {
            finalSegment += ` ${alternative.transcript}`;
            processedResultIndexRef.current = i + 1;
          } else {
            interimSegment += ` ${alternative.transcript}`;
          }
        }

        setInterimTranscript(sanitizeText(interimSegment));

        const cleanedFinal = sanitizeText(finalSegment);
        if (cleanedFinal.length > 0) {
          receivedFinalInThisRun = true;
          capturedAnyFinalRef.current = true;
          consecutiveEmptyRestartsRef.current = 0;
          callbackRef.current(cleanedFinal);
        }
      };

      recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
        setInterimTranscript('');

        if (!isSessionActiveRef.current) {
          setStatus(isSupported ? 'idle' : 'unsupported');
          return;
        }

        // Permanent errors stop the session cleanly and never trigger restarts
        if (PERMANENT_ERROR_CODES.has(event.error)) {
          isSessionActiveRef.current = false;
          hadPermanentErrorRef.current = true;
          clearRestartTimer();
          cleanupRecognition(false);
          setStatus('error');
          setErrorMessage(mapSpeechRecognitionError(event.error));
          return;
        }

        // If no speech was ever captured in the session and the browser reports no-speech,
        // stop cleanly and inform the user. If the user already spoke and paused between
        // sentences, allow onend to perform a bounded restart so longer responses continue.
        if (event.error === 'no-speech' && !capturedAnyFinalRef.current) {
          isSessionActiveRef.current = false;
          hadPermanentErrorRef.current = true;
          clearRestartTimer();
          cleanupRecognition(false);
          setStatus('error');
          setErrorMessage(mapSpeechRecognitionError('no-speech'));
        }
      };

      recognition.onend = () => {
        cleanupRecognition(false);
        setInterimTranscript('');

        if (hadPermanentErrorRef.current) {
          return;
        }

        if (!isSessionActiveRef.current) {
          setStatus(isSupported ? 'idle' : 'unsupported');
          return;
        }

        // Browser ended recognition while user is still actively listening (e.g. pause/silence
        // boundary). Safely restart up to a bounded limit to avoid infinite restart loops.
        if (!receivedFinalInThisRun) {
          consecutiveEmptyRestartsRef.current += 1;
        } else {
          consecutiveEmptyRestartsRef.current = 0;
        }

        if (consecutiveEmptyRestartsRef.current > MAX_CONSECUTIVE_EMPTY_RESTARTS) {
          isSessionActiveRef.current = false;
          if (!capturedAnyFinalRef.current) {
            setStatus('error');
            setErrorMessage(
              'No speech was captured. Try speaking again or type your message below.',
            );
          } else {
            setStatus('idle');
          }
          return;
        }

        clearRestartTimer();
        restartTimerRef.current = setTimeout(() => {
          restartTimerRef.current = null;
          if (isSessionActiveRef.current) {
            launchRecognitionInstance();
          }
        }, RESTART_DELAY_MS);
      };

      setStatus('listening');
      recognition.start();
    } catch {
      isSessionActiveRef.current = false;
      hadPermanentErrorRef.current = true;
      clearRestartTimer();
      cleanupRecognition(true);
      setStatus('error');
      setErrorMessage(
        'Unable to start voice recognition. Check microphone access or use text input.',
      );
    }
  }, [cleanupRecognition, clearRestartTimer, isSupported]);

  const cancelListening = useCallback(() => {
    isSessionActiveRef.current = false;
    clearRestartTimer();
    setInterimTranscript('');
    cleanupRecognition(true);
    setStatus(isSupported ? 'idle' : 'unsupported');
  }, [cleanupRecognition, clearRestartTimer, isSupported]);

  const stopListening = useCallback(() => {
    isSessionActiveRef.current = false;
    clearRestartTimer();
    const instance = recognitionRef.current;
    setInterimTranscript('');
    setStatus(isSupported ? 'idle' : 'unsupported');

    if (instance) {
      try {
        instance.stop();
      } catch {
        cleanupRecognition(true);
      }
    }
  }, [cleanupRecognition, clearRestartTimer, isSupported]);

  const startListening = useCallback(() => {
    const SpeechRecognitionCtor = getSpeechRecognitionConstructor();
    if (!SpeechRecognitionCtor) {
      setStatus('unsupported');
      setErrorMessage(
        'Voice input is not supported in this browser. You can continue using text input.',
      );
      return;
    }

    // Prevent overlapping or duplicate concurrent listening sessions
    if (isSessionActiveRef.current || recognitionRef.current) {
      return;
    }

    setErrorMessage(null);
    setInterimTranscript('');
    isSessionActiveRef.current = true;
    capturedAnyFinalRef.current = false;
    hadPermanentErrorRef.current = false;
    consecutiveEmptyRestartsRef.current = 0;

    launchRecognitionInstance();
  }, [launchRecognitionInstance]);

  const clearError = useCallback(() => {
    setErrorMessage(null);
    if (status === 'error') {
      setStatus(isSupported ? 'idle' : 'unsupported');
    }
  }, [isSupported, status]);

  useEffect(() => {
    return () => {
      isSessionActiveRef.current = false;
      clearRestartTimer();
      cleanupRecognition(true);
    };
  }, [cleanupRecognition, clearRestartTimer]);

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
