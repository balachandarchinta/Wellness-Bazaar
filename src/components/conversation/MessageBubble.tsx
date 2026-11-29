import type { ConversationMessage } from '../../types/conversation';
import { cn } from '../../utils/classNames';
import { BrandMark } from '../BrandMark';
import { StopSquareIcon, VolumeOnIcon } from '../Icons';

interface MessageBubbleProps {
  readonly message: ConversationMessage;
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onSpeak: (messageId: string, text: string) => void;
  readonly onStopSpeaking: () => void;
}

export function MessageBubble({
  message,
  speechSupported,
  isSpeaking,
  onSpeak,
  onStopSpeaking,
}: MessageBubbleProps) {
  const isAssistant = message.role === 'assistant';
  const paragraphs = message.content.split('\n\n');

  return (
    <article
      aria-label={isAssistant ? 'Wellness Bazaar curator message' : 'Your message'}
      className={cn(
        'flex items-start gap-3',
        isAssistant ? 'justify-start' : 'justify-end',
      )}
    >
      {isAssistant && <BrandMark className="mt-0.5 h-8 w-8 rounded-lg" />}

      <div
        className={cn(
          'max-w-[88%] rounded-2xl px-4 py-3.5 text-sm leading-relaxed sm:max-w-[80%] sm:px-5 sm:text-base',
          isAssistant
            ? 'border border-slate-200 bg-white text-slate-800 shadow-2xs'
            : 'bg-emerald-900 text-white shadow-xs',
        )}
      >
        <div className="mb-1.5 flex items-center justify-between gap-4">
          <span
            className={cn(
              'text-xs font-semibold tracking-wide',
              isAssistant ? 'text-emerald-900' : 'text-emerald-100',
            )}
          >
            {isAssistant ? 'Wellness Bazaar Curator' : 'You'}
          </span>

          {isAssistant && speechSupported && (
            <button
              type="button"
              onClick={() => {
                if (isSpeaking) {
                  onStopSpeaking();
                } else {
                  onSpeak(message.id, message.content);
                }
              }}
              aria-label={
                isSpeaking ? 'Stop reading this response' : 'Read this response aloud'
              }
              className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-900"
            >
              {isSpeaking ? (
                <>
                  <StopSquareIcon className="h-3.5 w-3.5" />
                  <span>Stop</span>
                </>
              ) : (
                <>
                  <VolumeOnIcon className="h-3.5 w-3.5" />
                  <span>Listen</span>
                </>
              )}
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}
