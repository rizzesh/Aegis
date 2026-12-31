import type { ReactNode } from 'react';
import { Inbox, type LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  headingLevel?: 'h2' | 'h3' | 'h4' | 'p';
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  headingLevel = 'h3',
  className = '',
}: EmptyStateProps) {
  const Heading = headingLevel;

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-aegis-border bg-aegis-surface/60 px-6 py-12 text-center ${className}`}
    >
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-aegis-border bg-aegis-elevated text-slate-400">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <Heading className="text-balance text-sm font-semibold text-slate-100">
        {title}
      </Heading>
      {description && (
        <p className="mt-1 max-w-sm text-pretty text-xs leading-relaxed text-slate-400">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
