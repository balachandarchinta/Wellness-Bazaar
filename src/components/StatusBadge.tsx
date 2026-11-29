import { cn } from '../utils/classNames';

type BadgeTone = 'emerald' | 'slate' | 'amber';

interface StatusBadgeProps {
  readonly label: string;
  readonly tone?: BadgeTone;
  readonly className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  emerald: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  slate: 'border-slate-200 bg-slate-100 text-slate-800',
  amber: 'border-amber-200 bg-amber-50 text-amber-900',
};

export function StatusBadge({ label, tone = 'emerald', className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
