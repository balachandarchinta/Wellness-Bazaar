import type { JourneyIconKey, ValueIconKey } from '../types/common';
import { cn } from '../utils/classNames';

interface IconProps {
  readonly className?: string;
}

function SvgFrame({
  className,
  children,
}: IconProps & { readonly children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('h-5 w-5 shrink-0', className)}
    >
      {children}
    </svg>
  );
}

export function ArrowRightIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </SvgFrame>
  );
}

export function ArrowLeftIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M19 12H5" />
      <path d="m11 6-6 6 6 6" />
    </SvgFrame>
  );
}

export function MicrophoneIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11a6.5 6.5 0 0 0 13 0" />
      <path d="M12 17.5V21" />
      <path d="M8.5 21h7" />
    </SvgFrame>
  );
}

export function StopSquareIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </SvgFrame>
  );
}

export function SendIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="m21 3-9 18-2.8-7.2L2 11l19-8Z" />
      <path d="m21 3-11.8 10.8" />
    </SvgFrame>
  );
}

export function VolumeOnIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.5 6a8.5 8.5 0 0 1 0 12" />
    </SvgFrame>
  );
}

export function VolumeOffIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      <path d="m21 9-6 6" />
      <path d="m15 9 6 6" />
    </SvgFrame>
  );
}

export function ResetIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M4 12a8 8 0 1 0 2.3-5.6L4 8.5" />
      <path d="M4 4v4.5h4.5" />
    </SvgFrame>
  );
}

export function CheckIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </SvgFrame>
  );
}

export function EditIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" />
    </SvgFrame>
  );
}

export function DownloadIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M12 4v11" />
      <path d="m7.5 11.5 4.5 4.5 4.5-4.5" />
      <path d="M4 19h16" />
    </SvgFrame>
  );
}

export function SearchIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </SvgFrame>
  );
}

export function CloseIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </SvgFrame>
  );
}

export function MenuIcon({ className }: IconProps) {
  return (
    <SvgFrame className={className}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </SvgFrame>
  );
}

export function JourneyStepIcon({
  name,
  className,
}: { readonly name: JourneyIconKey } & IconProps) {
  switch (name) {
    case 'converse':
      return (
        <SvgFrame className={className}>
          <path d="M21 12a8 8 0 0 1-8 8H6l-3 2 1-4a8 8 0 1 1 17-6Z" />
          <path d="M9 11h.01M12 11h.01M15 11h.01" />
        </SvgFrame>
      );
    case 'assess':
      return (
        <SvgFrame className={className}>
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="m8.5 12 2.2 2.2L15.5 9.5" />
        </SvgFrame>
      );
    case 'analyse':
      return (
        <SvgFrame className={className}>
          <path d="M4 19h16" />
          <path d="M7 15v-4" />
          <path d="M12 15V8" />
          <path d="M17 15v-6" />
        </SvgFrame>
      );
    case 'curate':
      return (
        <SvgFrame className={className}>
          <path d="M12 3 4.5 7.5 12 12l7.5-4.5L12 3Z" />
          <path d="M4.5 12 12 16.5l7.5-4.5" />
          <path d="M4.5 16.5 12 21l7.5-4.5" />
        </SvgFrame>
      );
    case 'compare':
      return (
        <SvgFrame className={className}>
          <rect x="3.5" y="5" width="7" height="14" rx="1.5" />
          <rect x="13.5" y="5" width="7" height="14" rx="1.5" />
        </SvgFrame>
      );
    case 'customise':
      return (
        <SvgFrame className={className}>
          <path d="M4 7h10" />
          <path d="M18 7h2" />
          <circle cx="16" cy="7" r="2" />
          <path d="M4 17h4" />
          <path d="M12 17h8" />
          <circle cx="10" cy="17" r="2" />
        </SvgFrame>
      );
    case 'quote':
      return (
        <SvgFrame className={className}>
          <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
          <path d="M14 3v5h5" />
          <path d="M9 13h6M9 17h4" />
        </SvgFrame>
      );
  }
}

export function ValueThemeIcon({
  name,
  className,
}: { readonly name: ValueIconKey } & IconProps) {
  switch (name) {
    case 'workforce':
      return (
        <SvgFrame className={className}>
          <circle cx="9" cy="8.5" r="2.75" />
          <path d="M4 18.5a5 5 0 0 1 10 0" />
          <circle cx="16.5" cy="9.5" r="2" />
          <path d="M15.5 18.5h4.5a3.5 3.5 0 0 0-3.5-3.5" />
        </SvgFrame>
      );
    case 'flexibility':
      return (
        <SvgFrame className={className}>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" />
          <path d="M16.75 13.5v6.5M13.5 16.75H20" />
        </SvgFrame>
      );
    case 'budget':
      return (
        <SvgFrame className={className}>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5v9" />
          <path d="M14.75 9.75c0-1.1-1.2-1.75-2.75-1.75s-2.75.65-2.75 1.75 1.1 1.65 2.75 2 2.75.95 2.75 2.15-1.2 1.85-2.75 1.85-2.75-.7-2.75-1.85" />
        </SvgFrame>
      );
    case 'comparison':
      return (
        <SvgFrame className={className}>
          <path d="M12 4v16" />
          <path d="M5 8h14" />
          <path d="M7 8 4.5 13h5L7 8Z" />
          <path d="M17 8 14.5 13h5L17 8Z" />
          <path d="M8.5 20h7" />
        </SvgFrame>
      );
    case 'insights':
      return (
        <SvgFrame className={className}>
          <path d="M4 18.5h16" />
          <path d="m6 14 4-4 3.5 2.5L18 7" />
          <circle cx="18" cy="7" r="1.5" />
        </SvgFrame>
      );
    case 'accessible':
      return (
        <SvgFrame className={className}>
          <circle cx="12" cy="5.5" r="1.75" />
          <path d="M5.5 9.5h13" />
          <path d="M12 9.5v4.5" />
          <path d="m9.25 19.5 2.75-5.5 2.75 5.5" />
        </SvgFrame>
      );
  }
}
