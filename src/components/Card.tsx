import type { ReactNode } from 'react';
import { cn } from '../utils/classNames';

interface CardProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly as?: 'div' | 'article' | 'section';
}

export function Card({ children, className, as = 'div' }: CardProps) {
  const Component = as;
  return (
    <Component
      className={cn(
        'rounded-2xl border border-slate-200 bg-white p-6 shadow-xs',
        className,
      )}
    >
      {children}
    </Component>
  );
}
