import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import type { ComplianceLevel, InteractionStatus } from '../types';

type SafetyVariant = InteractionStatus | ComplianceLevel;

type SafetyBadgeProps = (
  | { status: InteractionStatus; level?: never }
  | { level: ComplianceLevel; status?: never }
) & {
  label?: string;
  size?: 'sm' | 'md';
  className?: string;
};

const VARIANT_STYLES: Record<
  SafetyVariant,
  { label: string; icon: LucideIcon; classes: string }
> = {
  approved: {
    label: 'Approved',
    icon: CheckCircle2,
    classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  pending: {
    label: 'Pending',
    icon: Clock,
    classes: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  blocked: {
    label: 'Blocked',
    icon: AlertOctagon,
    classes: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
  low: {
    label: 'Low',
    icon: ShieldCheck,
    classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  medium: {
    label: 'Medium',
    icon: AlertTriangle,
    classes: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
  high: {
    label: 'High',
    icon: ShieldAlert,
    classes: 'border-orange-500/30 bg-orange-500/10 text-orange-300',
  },
  critical: {
    label: 'Critical',
    icon: AlertOctagon,
    classes: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
  },
};

export function SafetyBadge({
  status,
  level,
  label,
  size = 'sm',
  className = '',
}: SafetyBadgeProps) {
  const variant: SafetyVariant = status ?? level;
  const style = VARIANT_STYLES[variant];
  const Icon = style.icon;
  const sizeClasses =
    size === 'md' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium leading-none ${style.classes} ${sizeClasses} ${className}`}
    >
      <Icon
        className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'}
        aria-hidden="true"
      />
      <span>{label ?? style.label}</span>
    </span>
  );
}
