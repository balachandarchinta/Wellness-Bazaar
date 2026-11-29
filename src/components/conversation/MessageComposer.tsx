import type { KeyboardEvent, RefObject, SyntheticEvent } from 'react';
import type { VoiceInputStatus } from '../../types/conversation';
import { cn } from '../../utils/classNames';
import { MicrophoneIcon, SendIcon, StopSquareIcon } from '../Icons';

interface MessageComposerProps {
  readonly draft: string;
  readonly validationError: string | null;
  readonly voiceSupported: boolean;
  readonly voiceStatus: VoiceInputStatus;
  readonly interimTranscript: string;
  readonly voiceError: string | null;
  readonly inputRef: RefObject<HTMLTextAreaElement | null>;
  readonly onDraftChange: (value: string) => void;
  readonly onSubmit: () => void;
  readonly onToggleVoice: () => void;
  readonly onDismissVoiceError: () => void;
}

export function MessageComposer({
  draft,
  validationError,
  voiceSupported,
  voiceStatus,
  interimTranscript,
  voiceError,
  inputRef,
  onDraftChange,
  onSubmit,
  onToggleVoice,
  onDismissVoiceError,
}: MessageComposerProps) {
  const isListening = voiceStatus === 'listening';

  const handleFormSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
      {isListening && (
        <div
          role="status"
          aria-live="polite"
          className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-950 sm:text-sm"
        >
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-full bg-emerald-600"
            />
            <span className="font-semibold">Listening via microphone…</span>
            {interimTranscript.length > 0 && (
              <span className="text-emerald-900">“{interimTranscript}”</span>
            )}
          </div>
          <span className="text-xs text-emerald-800">
            Recognised text appears in the message box so you can review before sending.
          </span>
        </div>
      )}

      {voiceError && (
        <div
          role="alert"
          className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-950 sm:text-sm"
        >
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={onDismissVoiceError}
            className="shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {validationError && (
        <p
          id="composer-error"
          role="alert"
          className="mb-2 text-xs font-medium text-rose-700 sm:text-sm"
        >
          {validationError}
        </p>
      )}

      <form onSubmit={handleFormSubmit} noValidate className="space-y-2.5">
        <label htmlFor="curator-message-input" className="sr-only">
          Message the Wellness Bazaar curator
        </label>

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              id="curator-message-input"
              rows={2}
              value={draft}
              onChange={(event) => {
                onDraftChange(event.target.value);
              }}
              onKeyDown={handleKeyDown}
              aria-invalid={validationError !== null}
              aria-describedby={
                validationError ? 'composer-error composer-help' : 'composer-help'
              }
              placeholder="Share a workforce wellness goal, budget priority, or question..."
              className={cn(
                'block w-full resize-none rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-500 focus:bg-white sm:text-base',
                validationError
                  ? 'border-rose-400 focus:border-rose-500'
                  : 'border-slate-300 focus:border-emerald-700',
              )}
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onToggleVoice}
              disabled={!voiceSupported}
              aria-pressed={isListening}
              aria-label={
                !voiceSupported
                  ? 'Voice input unavailable in this browser'
                  : isListening
                    ? 'Stop voice input'
                    : 'Start voice input'
              }
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors',
                !voiceSupported
                  ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-500'
                  : isListening
                    ? 'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-950',
              )}
            >
              {isListening ? (
                <>
                  <StopSquareIcon className="h-4 w-4" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <MicrophoneIcon className="h-4 w-4" />
                  <span>Voice</span>
                </>
              )}
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-900"
            >
              <span>Send</span>
              <SendIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          id="composer-help"
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"
        >
          <span>Press Enter to send, Shift + Enter for a new line.</span>
          {!voiceSupported && (
            <span>Voice input is not supported in this browser; text chat is ready.</span>
          )}
        </div>
      </form>
    </div>
  );
}
