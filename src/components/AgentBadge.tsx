import {
  Bot,
  FileText,
  MessageSquare,
  Scale,
  SearchCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { AgentActionType } from '../types';

interface AgentBadgeProps {
  agentName: string;
  action?: AgentActionType | (string & {});
  size?: 'sm' | 'md';
  className?: string;
}

function getAgentStyle(name: string): { icon: LucideIcon; classes: string } {
  const normalized = name.toLowerCase();
  if (normalized.includes('policy')) {
    return {
      icon: Scale,
      classes: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
    };
  }
  if (normalized.includes('verif')) {
    return {
      icon: SearchCheck,
      classes: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    };
  }
  if (normalized.includes('audit')) {
    return {
      icon: FileText,
      classes: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
    };
  }
  if (normalized.includes('response')) {
    return {
      icon: Sparkles,
      classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    };
  }
  if (normalized.includes('feedback')) {
    return {
      icon: MessageSquare,
      classes: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    };
  }
  return {
    icon: Bot,
    classes: 'border-aegis-border bg-aegis-elevated text-slate-300',
  };
}

export function AgentBadge({
  agentName,
  action,
  size = 'sm',
  className = '',
}: AgentBadgeProps) {
  const { icon: Icon, classes } = getAgentStyle(agentName);
  const sizeClasses =
    size === 'md' ? 'px-2.5 py-1 text-xs gap-1.5' : 'px-2 py-0.5 text-[11px] gap-1';

  return (
    <span
      className={`inline-flex items-center rounded-md border font-medium leading-none ${classes} ${sizeClasses} ${className}`}
    >
      <Icon className={size === 'md' ? 'h-3.5 w-3.5' : 'h-3 w-3'} aria-hidden="true" />
      <span>{agentName}</span>
      {action && (
        <span className="ml-0.5 rounded bg-black/25 px-1 py-0.5 font-mono text-[10px] uppercase tracking-wide text-slate-200">
          {action}
        </span>
      )}
    </span>
  );
}
