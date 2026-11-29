import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useVoiceInput } from '../hooks/useVoiceInput';
import type {
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionInstance,
} from '../utils/speechRecognition';

class ControlledSpeechRecognition implements SpeechRecognitionInstance {
  public static instances: ControlledSpeechRecognition[] = [];
  public continuous = false;
  public interimResults = false;
  public lang = 'en-US';
  public onstart: (() => void) | null = null;
  public onresult: ((event: SpeechRecognitionEventLike) => void) | null = null;
  public onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null = null;
  public onend: (() => void) | null = null;
  public start = vi.fn(() => {
    this.onstart?.();
  });
  public stop = vi.fn(() => {
    this.onend?.();
  });
  public abort = vi.fn();

  public constructor() {
    ControlledSpeechRecognition.instances.push(this);
  }
}

function setRecognitionCtor(
  ctor: (new () => SpeechRecognitionInstance) | undefined,
): void {
  Object.defineProperty(window, 'SpeechRecognition', {
    configurable: true,
    writable: true,
    value: ctor,
  });
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    configurable: true,
    writable: true,
    value: undefined,
  });
}

describe('useVoiceInput continuous listening lifecycle', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    ControlledSpeechRecognition.instances = [];
    setRecognitionCtor(ControlledSpeechRecognition);
  });

  afterEach(() => {
    vi.useRealTimers();
    setRecognitionCtor(undefined);
  });

  it('uses continuous mode, safely restarts after onend during active listening, and accumulates transcripts without duplicates', () => {
    const finalizedSegments: string[] = [];
    const { result } = renderHook(() =>
      useVoiceInput({
        onTranscriptFinalized: (segment) => {
          finalizedSegments.push(segment);
        },
      }),
    );

    act(() => {
      result.current.startListening();
    });

    expect(ControlledSpeechRecognition.instances).toHaveLength(1);
    const first = ControlledSpeechRecognition.instances[0];
    expect(first?.continuous).toBe(true);
    expect(first?.interimResults).toBe(true);
    expect(result.current.status).toBe('listening');

    // Calling startListening while already active does not spawn an overlapping instance
    act(() => {
      result.current.startListening();
    });
    expect(ControlledSpeechRecognition.instances).toHaveLength(1);

    // Emit interim and final speech, including a re-emitted overlapping resultIndex
    act(() => {
      first?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: false,
            length: 1,
            0: { transcript: 'We want to improve' },
          },
        },
      });
    });
    expect(result.current.interimTranscript).toBe('We want to improve');

    act(() => {
      first?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'We want to improve preventive healthcare.' },
          },
        },
      });
      // Simulate duplicate browser replay of index 0
      first?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'We want to improve preventive healthcare.' },
          },
        },
      });
    });

    expect(finalizedSegments).toEqual(['We want to improve preventive healthcare.']);

    // Simulate natural pause where browser emits no-speech + onend while user is still listening
    act(() => {
      first?.onerror?.({ error: 'no-speech' });
      first?.onend?.();
    });
    expect(result.current.status).toBe('listening');
    expect(result.current.errorMessage).toBeNull();

    // Safe restart creates second instance after short delay
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(ControlledSpeechRecognition.instances).toHaveLength(2);
    const second = ControlledSpeechRecognition.instances[1];

    act(() => {
      second?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'We want annual health screening and fitness.' },
          },
        },
      });
    });

    expect(finalizedSegments).toEqual([
      'We want to improve preventive healthcare.',
      'We want annual health screening and fitness.',
    ]);

    // Manual Stop prevents further restarts
    act(() => {
      result.current.stopListening();
    });
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(result.current.status).toBe('idle');
    expect(ControlledSpeechRecognition.instances).toHaveLength(2);
  });

  it('does not restart on permanent errors such as permission denied or initial no-speech', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscriptFinalized: vi.fn() }),
    );

    act(() => {
      result.current.startListening();
    });
    const first = ControlledSpeechRecognition.instances[0];

    act(() => {
      first?.onerror?.({ error: 'not-allowed' });
      first?.onend?.();
      vi.advanceTimersByTime(500);
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toMatch(/Microphone permission was denied/i);
    expect(ControlledSpeechRecognition.instances).toHaveLength(1);

    // Initial no-speech before any speech was captured stops cleanly with feedback
    act(() => {
      result.current.clearError();
      result.current.startListening();
    });
    const second = ControlledSpeechRecognition.instances[1];
    act(() => {
      second?.onerror?.({ error: 'no-speech' });
      second?.onend?.();
      vi.advanceTimersByTime(500);
    });

    expect(result.current.status).toBe('error');
    expect(result.current.errorMessage).toMatch(/No speech was detected/i);
    expect(ControlledSpeechRecognition.instances).toHaveLength(2);
  });

  it('bounds consecutive empty restarts to prevent infinite restart loops', () => {
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscriptFinalized: vi.fn() }),
    );

    act(() => {
      result.current.startListening();
    });

    // Trigger repeated silent onend events
    for (let i = 0; i < 8; i += 1) {
      const current =
        ControlledSpeechRecognition.instances[
          ControlledSpeechRecognition.instances.length - 1
        ];
      act(() => {
        current?.onend?.();
        vi.advanceTimersByTime(200);
      });
    }

    expect(result.current.status).toBe('error');
    expect(ControlledSpeechRecognition.instances.length).toBeLessThanOrEqual(6);
  });

  it('cancels pending restarts and aborts active recognition on cancelListening and unmount', () => {
    const { result, unmount } = renderHook(() =>
      useVoiceInput({ onTranscriptFinalized: vi.fn() }),
    );

    act(() => {
      result.current.startListening();
    });
    const first = ControlledSpeechRecognition.instances[0];

    // End naturally to schedule a pending restart timer, then cancel before timer fires
    act(() => {
      first?.onend?.();
      result.current.cancelListening();
      vi.advanceTimersByTime(500);
    });
    expect(ControlledSpeechRecognition.instances).toHaveLength(1);
    expect(result.current.status).toBe('idle');

    // Start again and unmount cleanly
    act(() => {
      result.current.startListening();
    });
    const second = ControlledSpeechRecognition.instances[1];
    unmount();
    expect(second?.abort).toHaveBeenCalledTimes(1);
  });

  it('reports unsupported cleanly when SpeechRecognition is unavailable', () => {
    setRecognitionCtor(undefined);
    const { result } = renderHook(() =>
      useVoiceInput({ onTranscriptFinalized: vi.fn() }),
    );

    expect(result.current.isSupported).toBe(false);
    expect(result.current.status).toBe('unsupported');
  });
});
