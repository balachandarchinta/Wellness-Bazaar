import { cn } from '../../utils/classNames';
import { CheckIcon } from '../Icons';

interface JourneyProgressProps {
  readonly isProfileConfirmed: boolean;
}

const JOURNEY_MILESTONES = [
  { id: 'converse', label: 'Converse' },
  { id: 'assess', label: 'Assess' },
  { id: 'review', label: 'Review' },
  { id: 'analyse', label: 'Analyse' },
  { id: 'confirm', label: 'Confirm Needs Profile' },
] as const;

export function JourneyProgress({ isProfileConfirmed }: JourneyProgressProps) {
  const activeIndex = isProfileConfirmed ? 4 : 3;

  return (
    <nav aria-label="Wellness curation progress">
      <ol className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        {JOURNEY_MILESTONES.map((milestone, index) => {
          const isCompleted = index < activeIndex || (isProfileConfirmed && index === 4);
          const isCurrent = !isProfileConfirmed && index === activeIndex;

          return (
            <li
              key={milestone.id}
              aria-current={
                isCurrent || (isProfileConfirmed && index === 4) ? 'step' : undefined
              }
              className="flex items-center gap-2"
            >
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5',
                  isCurrent
                    ? 'border-emerald-700 bg-emerald-800 text-white'
                    : isCompleted
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                      : 'border-slate-200 bg-white text-slate-600',
                )}
              >
                {isCompleted ? (
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-700" />
                ) : (
                  <span
                    className={cn(
                      'text-xs font-bold',
                      isCurrent ? 'text-emerald-100' : 'text-slate-500',
                    )}
                  >
                    {String(index + 1)}
                  </span>
                )}
                <span>{milestone.label}</span>
              </span>
              {index < JOURNEY_MILESTONES.length - 1 && (
                <span aria-hidden="true" className="text-slate-400">
                  →
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
