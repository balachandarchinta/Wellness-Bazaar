import { useCallback, useEffect, useRef } from 'react';
import {
  CuratorSidebar,
  type AssessmentProgressStatus,
} from '../components/conversation/CuratorSidebar';
import { MessageBubble } from '../components/conversation/MessageBubble';
import { MessageComposer } from '../components/conversation/MessageComposer';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ResetIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from '../components/Icons';
import { StatusBadge } from '../components/StatusBadge';
import { STARTER_PROMPTS } from '../data/conversation';
import { useConversation } from '../hooks/useConversation';
import { useSpeechOutput } from '../hooks/useSpeechOutput';
import { useVoiceInput } from '../hooks/useVoiceInput';
import type { ConversationEngine, ConversationMessage } from '../types/conversation';
import { cn } from '../utils/classNames';

interface CuratorPageProps {
  readonly appName: string;
  readonly engine?: ConversationEngine;
  readonly onBackToWelcome: () => void;
  readonly onStartAssessment?: () => void;
  readonly assessmentStatus?: AssessmentProgressStatus;
}

export function CuratorPage({
  appName,
  engine,
  onBackToWelcome,
  onStartAssessment,
  assessmentStatus = 'not_started',
}: CuratorPageProps) {
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messageListRef = useRef<HTMLDivElement>(null);

  const speech = useSpeechOutput();
  const { autoSpeakEnabled, speakMessage } = speech;

  const handleAssistantMessage = useCallback(
    (message: ConversationMessage) => {
      if (autoSpeakEnabled) {
        speakMessage(message.id, message.content);
      }
    },
    [autoSpeakEnabled, speakMessage],
  );

  const conversation = useConversation({
    engine,
    onAssistantMessage: handleAssistantMessage,
  });

  const voice = useVoiceInput({
    onTranscriptFinalized: (transcript) => {
      conversation.appendVoiceTranscript(transcript);
    },
  });

  useEffect(() => {
    const messageList = messageListRef.current;
    if (!messageList) {
      return;
    }

    // Only scroll the inner message pane; never use scrollIntoView() which moves the outer page viewport.
    if (conversation.messages.length > 1) {
      messageList.scrollTop = messageList.scrollHeight;
    } else {
      messageList.scrollTop = 0;
    }
  }, [conversation.messages.length]);

  const handleToggleVoice = () => {
    if (voice.status === 'listening') {
      voice.stopListening();
      inputRef.current?.focus({ preventScroll: true });
    } else {
      speech.stopSpeaking();
      voice.startListening();
    }
  };

  const handleSelectPrompt = (prompt: string) => {
    if (voice.status === 'listening') {
      voice.cancelListening();
    }
    conversation.submitMessage(prompt);
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleSubmit = () => {
    if (voice.status === 'listening') {
      voice.cancelListening();
    }
    conversation.submitMessage();
  };

  const handleReset = () => {
    voice.cancelListening();
    voice.clearError();
    speech.stopSpeaking();
    conversation.resetConversation();
    inputRef.current?.focus({ preventScroll: true });
  };

  const handleExitWorkspace = () => {
    voice.cancelListening();
    speech.stopSpeaking();
    onBackToWelcome();
  };

  const handleOpenAssessment = () => {
    voice.cancelListening();
    speech.stopSpeaking();
    onStartAssessment?.();
  };

  const assessmentButtonLabel =
    assessmentStatus === 'completed'
      ? 'View Assessment'
      : assessmentStatus === 'in_progress'
        ? 'Continue Assessment'
        : 'Start Assessment';

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Workspace Header Bar */}
      <div className="mb-6 flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={handleExitWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-emerald-800 transition-colors hover:text-emerald-950"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Back to Welcome</span>
          </button>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {appName} Curator
            </h1>
            <StatusBadge label="Exploratory Conversation" tone="emerald" />
          </div>
          <p className="text-sm text-slate-600">
            Explore corporate wellness priorities by typing or using browser voice input.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onStartAssessment && (
            <button
              type="button"
              onClick={handleOpenAssessment}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900 sm:text-sm"
            >
              <span>{assessmentButtonLabel}</span>
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={speech.toggleAutoSpeak}
            disabled={!speech.isSupported}
            aria-pressed={speech.autoSpeakEnabled}
            className={cn(
              'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm',
              !speech.isSupported
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500'
                : speech.autoSpeakEnabled
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-950 hover:bg-emerald-100'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
            )}
          >
            {speech.autoSpeakEnabled ? (
              <VolumeOnIcon className="h-4 w-4" />
            ) : (
              <VolumeOffIcon className="h-4 w-4" />
            )}
            <span>
              {!speech.isSupported
                ? 'Voice Output Unavailable'
                : speech.autoSpeakEnabled
                  ? 'Voice Output: On'
                  : 'Voice Output: Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 sm:text-sm"
          >
            <ResetIcon className="h-4 w-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Two-Column B2B Curation Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section
          aria-label="Curator conversation"
          className="flex h-[calc(100vh-16rem)] min-h-[28rem] max-h-[46rem] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-slate-50/70 shadow-xs lg:col-span-8"
        >
          {/* Scrollable Message History */}
          <div
            ref={messageListRef}
            role="log"
            aria-live="polite"
            aria-relevant="additions"
            aria-label="Conversation messages"
            className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6"
          >
            {conversation.messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                speechSupported={speech.isSupported}
                isSpeaking={speech.speakingMessageId === message.id}
                onSpeak={speech.speakMessage}
                onStopSpeaking={speech.stopSpeaking}
              />
            ))}

            {!conversation.hasUserMessages && (
              <div className="pt-2 pl-0 sm:pl-11">
                <p className="mb-2.5 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                  Start with a common topic
                </p>
                <div className="flex flex-wrap gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => {
                        handleSelectPrompt(prompt);
                      }}
                      className="rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-left text-xs font-medium text-emerald-950 shadow-2xs transition-colors hover:border-emerald-400 hover:bg-emerald-50 sm:text-sm"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Anchored Composer */}
          <MessageComposer
            draft={conversation.draft}
            validationError={conversation.validationError}
            voiceSupported={voice.isSupported}
            voiceStatus={voice.status}
            interimTranscript={voice.interimTranscript}
            voiceError={voice.errorMessage}
            inputRef={inputRef}
            onDraftChange={conversation.setDraft}
            onSubmit={handleSubmit}
            onToggleVoice={handleToggleVoice}
            onDismissVoiceError={voice.clearError}
          />
        </section>

        <div className="lg:col-span-4">
          <CuratorSidebar
            onSelectPrompt={handleSelectPrompt}
            onStartAssessment={onStartAssessment ? handleOpenAssessment : undefined}
            assessmentStatus={assessmentStatus}
          />
        </div>
      </div>
    </div>
  );
}
