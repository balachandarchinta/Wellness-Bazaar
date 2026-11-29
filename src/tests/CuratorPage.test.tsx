import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CuratorPage } from '../pages/CuratorPage';
import type {
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionEventLike,
  SpeechRecognitionInstance,
} from '../utils/speechRecognition';

class MockSpeechRecognition implements SpeechRecognitionInstance {
  public static latestInstance: MockSpeechRecognition | null = null;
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
    MockSpeechRecognition.latestInstance = this;
  }
}

class MockSpeechSynthesisUtterance {
  public text: string;
  public lang = '';
  public rate = 1;
  public onend: (() => void) | null = null;
  public onerror: (() => void) | null = null;

  public constructor(text: string) {
    this.text = text;
  }
}

function setBrowserSpeechApis(options: {
  recognition?: (new () => SpeechRecognitionInstance) | undefined;
  synthesis?:
    { speak: ReturnType<typeof vi.fn>; cancel: ReturnType<typeof vi.fn> } | undefined;
}) {
  Object.defineProperty(window, 'SpeechRecognition', {
    configurable: true,
    writable: true,
    value: options.recognition,
  });
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    configurable: true,
    writable: true,
    value: undefined,
  });
  Object.defineProperty(window, 'speechSynthesis', {
    configurable: true,
    writable: true,
    value: options.synthesis,
  });
  Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
    configurable: true,
    writable: true,
    value: options.synthesis ? MockSpeechSynthesisUtterance : undefined,
  });
}

afterEach(() => {
  MockSpeechRecognition.latestInstance = null;
  setBrowserSpeechApis({ recognition: undefined, synthesis: undefined });
});

describe('CuratorPage conversational workspace', () => {
  it('keeps initial mount scrolled to top without calling scrollIntoView and scrolls inner log on new messages', async () => {
    const scrollIntoViewSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewSpy;
    const user = userEvent.setup();

    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Wellness Bazaar Curator' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back to Welcome' })).toBeInTheDocument();
    expect(scrollIntoViewSpy).not.toHaveBeenCalled();

    const log = screen.getByRole('log', { name: 'Conversation messages' });
    Object.defineProperty(log, 'scrollHeight', {
      configurable: true,
      value: 640,
    });
    expect(log.scrollTop).toBe(0);

    const input = screen.getByLabelText('Message the Wellness Bazaar curator');
    await user.type(input, 'We want to improve employee fitness.{Enter}');

    expect(scrollIntoViewSpy).not.toHaveBeenCalled();
    expect(log.scrollTop).toBe(640);
  });

  it('renders welcome message, starter prompts, and initiates conversation on prompt click', async () => {
    const user = userEvent.setup();
    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />);

    const log = screen.getByRole('log', { name: 'Conversation messages' });
    expect(
      within(log).getByText(/Hello! I'm your Wellness Bazaar curator/i),
    ).toBeInTheDocument();

    const starterButton = within(log).getByRole('button', {
      name: 'Help me explore preventive health programmes.',
    });
    await user.click(starterButton);

    expect(
      within(log).getByText('Help me explore preventive health programmes.'),
    ).toBeInTheDocument();
    expect(
      within(log).getByText(/Preventive health programmes focus on proactive wellbeing/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Message the Wellness Bazaar curator')).toHaveFocus();
  });

  it('submits text via keyboard Enter, blocks empty messages, and resets conversation cleanly', async () => {
    const user = userEvent.setup();
    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />);

    const input = screen.getByLabelText('Message the Wellness Bazaar curator');

    // Empty submission shows validation error without adding a user message
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Message is required.');

    // Type custom message and submit via Enter key
    await user.type(input, 'Our HR team wants a budget friendly wellness plan.{Enter}');

    const log = screen.getByRole('log', { name: 'Conversation messages' });
    expect(
      within(log).getByText('Our HR team wants a budget friendly wellness plan.'),
    ).toBeInTheDocument();
    expect(
      within(log).getByText(/Designing within a clear budget is central/i),
    ).toBeInTheDocument();
    expect(input).toHaveValue('');

    // Reset clears all user messages and restores clean welcome state
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(
      within(log).queryByRole('article', { name: 'Your message' }),
    ).not.toBeInTheDocument();
    expect(
      within(log).getByText(/Hello! I'm your Wellness Bazaar curator/i),
    ).toBeInTheDocument();
  });

  it('handles unsupported browser voice and speech synthesis gracefully while keeping text chat usable', async () => {
    const user = userEvent.setup();
    setBrowserSpeechApis({ recognition: undefined, synthesis: undefined });

    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />);

    expect(
      screen.getByRole('button', { name: 'Voice input unavailable in this browser' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Voice Output Unavailable' }),
    ).toBeDisabled();

    // Text chat still works cleanly
    const input = screen.getByLabelText('Message the Wellness Bazaar curator');
    await user.type(input, 'Tell me about programme duration{Enter}');
    expect(
      screen.getByText(/Short-term pilots or quarterly themes/i),
    ).toBeInTheDocument();
  });

  it('populates editable composer text from browser speech recognition without auto-submitting and handles voice errors', async () => {
    const user = userEvent.setup();
    setBrowserSpeechApis({ recognition: MockSpeechRecognition, synthesis: undefined });

    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />);

    const voiceButton = screen.getByRole('button', { name: 'Start voice input' });
    await user.click(voiceButton);

    expect(screen.getByRole('status')).toHaveTextContent('Listening via microphone');
    const instance = MockSpeechRecognition.latestInstance;
    expect(instance).not.toBeNull();

    // Emit interim and then finalized speech
    act(() => {
      instance?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: { isFinal: false, length: 1, 0: { transcript: 'explore preventive' } },
        },
      });
    });
    expect(screen.getByRole('status')).toHaveTextContent('explore preventive');

    act(() => {
      instance?.onresult?.({
        resultIndex: 0,
        results: {
          length: 1,
          0: {
            isFinal: true,
            length: 1,
            0: { transcript: 'Explore preventive health' },
          },
        },
      });
      instance?.onend?.();
    });

    // Recognised speech appears in editable input without auto-submitting
    const input = screen.getByLabelText('Message the Wellness Bazaar curator');
    expect(input).toHaveValue('Explore preventive health');
    expect(
      within(screen.getByRole('log', { name: 'Conversation messages' })).queryByText(
        'Explore preventive health',
      ),
    ).not.toBeInTheDocument();

    // User can edit text before submitting
    await user.type(input, ' for hybrid teams');
    expect(input).toHaveValue('Explore preventive health for hybrid teams');

    // Simulate permission-denied error on next attempt
    await user.click(screen.getByRole('button', { name: 'Stop voice input' }));
    await user.click(screen.getByRole('button', { name: 'Start voice input' }));
    act(() => {
      MockSpeechRecognition.latestInstance?.onerror?.({ error: 'not-allowed' });
      MockSpeechRecognition.latestInstance?.onend?.();
    });
    expect(screen.getByRole('alert')).toHaveTextContent(
      /Microphone permission was denied/i,
    );
  });

  it('supports opt-in browser speech synthesis and cancels speech on reset or unmount', async () => {
    const user = userEvent.setup();
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    setBrowserSpeechApis({
      recognition: undefined,
      synthesis: { speak: speakMock, cancel: cancelMock },
    });

    const { unmount } = render(
      <CuratorPage appName="Wellness Bazaar" onBackToWelcome={vi.fn()} />,
    );

    const speechToggle = screen.getByRole('button', { name: 'Voice Output: Off' });
    expect(speechToggle).toHaveAttribute('aria-pressed', 'false');

    // Sending while opt-in speech is Off does not automatically speak
    const input = screen.getByLabelText('Message the Wellness Bazaar curator');
    await user.type(input, 'Hello{Enter}');
    expect(speakMock).not.toHaveBeenCalled();

    // Enabling opt-in speech speaks subsequent assistant responses
    await user.click(speechToggle);
    expect(screen.getByRole('button', { name: 'Voice Output: On' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.type(input, 'Help me explore preventive health programmes.{Enter}');
    expect(speakMock).toHaveBeenCalledTimes(1);

    // Per-message Listen / Stop control triggers playback and cancels prior speech cleanly
    const listenButtons = screen.getAllByRole('button', {
      name: 'Read this response aloud',
    });
    const firstListenButton = listenButtons[0];
    expect(firstListenButton).toBeDefined();
    if (firstListenButton) {
      await user.click(firstListenButton);
    }
    expect(speakMock).toHaveBeenCalledTimes(2);
    expect(
      screen.getByRole('button', { name: 'Stop reading this response' }),
    ).toBeInTheDocument();

    // Reset cancels active speech
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(cancelMock).toHaveBeenCalled();

    unmount();
    expect(cancelMock.mock.calls.length).toBeGreaterThanOrEqual(2);
  });

  it('cancels active voice recognition cleanly on Reset and Back to Welcome navigation', async () => {
    const user = userEvent.setup();
    const onBackToWelcome = vi.fn();
    setBrowserSpeechApis({ recognition: MockSpeechRecognition, synthesis: undefined });

    render(<CuratorPage appName="Wellness Bazaar" onBackToWelcome={onBackToWelcome} />);

    // Start listening then click Reset -> active recognition is aborted
    await user.click(screen.getByRole('button', { name: 'Start voice input' }));
    const firstInstance = MockSpeechRecognition.latestInstance;
    expect(firstInstance).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(firstInstance?.abort).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Start voice input' })).toBeInTheDocument();

    // Start listening then click Back to Welcome -> active recognition is aborted
    await user.click(screen.getByRole('button', { name: 'Start voice input' }));
    const secondInstance = MockSpeechRecognition.latestInstance;
    expect(secondInstance).not.toBeNull();

    await user.click(screen.getByRole('button', { name: 'Back to Welcome' }));
    expect(secondInstance?.abort).toHaveBeenCalledTimes(1);
    expect(onBackToWelcome).toHaveBeenCalledTimes(1);
  });
});
