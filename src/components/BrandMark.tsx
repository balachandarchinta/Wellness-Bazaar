import { cn } from '../utils/classNames';

interface BrandMarkProps {
  readonly className?: string;
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 36 36"
      className={cn('h-9 w-9 shrink-0', className)}
      fill="none"
    >
      <rect width="36" height="36" rx="10" fill="#065F46" />
      <path
        d="M18 7.5c-5.2 3-8.25 7.6-8.25 12.75a8.25 8.25 0 0 0 16.5 0C26.25 15.1 23.2 10.5 18 7.5Z"
        fill="#A7F3D0"
      />
      <path
        d="M18 12.5v13.5M18 19l3.75-3M18 21.5l-3.75-3"
        stroke="#064E3B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
