import { Loader2 } from 'lucide-react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  announce?: boolean;
  iconClassName?: string;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LoadingSpinnerProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
};

export function LoadingSpinner({
  size = 'md',
  label,
  announce = true,
  iconClassName = 'text-aegis-accent',
  className = 'text-slate-400',
}: LoadingSpinnerProps) {
  return (
    <span
      role={announce ? 'status' : undefined}
      className={`inline-flex items-center justify-center gap-2.5 ${className}`}
    >
      <Loader2
        className={`${SIZE_CLASSES[size]} animate-spin motion-reduce:animate-none ${iconClassName}`}
        aria-hidden="true"
      />
      {label ? (
        <span className="text-sm font-medium">{label}</span>
      ) : (
        announce && <span className="sr-only">Loading...</span>
      )}
    </span>
  );
}
