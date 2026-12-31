import { AlertTriangle, CheckCircle2, Cpu, type LucideIcon } from 'lucide-react';
import type { LLMCallResult } from '../types';

type LlmState = 'live' | 'fallback' | 'mock';

interface LlmStatusProps {
  compact?: boolean;
  source?: LLMCallResult['source'];
  model?: string;
  error?: string;
  className?: string;
}

const STATE_STYLES: Record<
  LlmState,
  {
    icon: LucideIcon;
    label: string;
    badge: string;
    classes: string;
    iconClasses: string;
  }
> = {
  live: {
    icon: CheckCircle2,
    label: 'LLM Endpoint Live',
    badge: 'Live',
    classes: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    iconClasses: 'text-emerald-400',
  },
  fallback: {
    icon: AlertTriangle,
    label: 'LLM Fallback Active',
    badge: 'Fallback',
    classes: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    iconClasses: 'text-amber-400',
  },
  mock: {
    icon: Cpu,
    label: 'Mock-First Demo Mode',
    badge: 'Demo',
    classes: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
    iconClasses: 'text-cyan-400',
  },
};

function readEnv(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function LlmStatus({
  compact = false,
  source,
  model,
  error,
  className = '',
}: LlmStatusProps) {
  const envUrl = readEnv(import.meta.env.VITE_LLM_API_URL);
  const envKey = readEnv(import.meta.env.VITE_LLM_API_KEY);
  const envModel = readEnv(import.meta.env.VITE_LLM_MODEL);
  const configured = Boolean(envUrl && envKey);
  const activeModel = model?.trim() || envModel || 'configured endpoint';
  const normalizedError = error?.trim();

  const state: LlmState =
    source === 'fallback' || Boolean(normalizedError)
      ? 'fallback'
      : source === 'live' || configured
        ? 'live'
        : 'mock';

  const config = STATE_STYLES[state];
  const detail =
    state === 'live'
      ? `Connected to ${activeModel}.`
      : state === 'fallback'
        ? normalizedError ||
          'Live endpoint could not be reached. Serving deterministic mock responses.'
        : 'No LLM API key configured. Set VITE_LLM_API_URL, VITE_LLM_API_KEY, and VITE_LLM_MODEL in .env for live calls.';

  const Icon = config.icon;

  if (compact) {
    return (
      <span
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.classes} ${className}`}
        title={detail}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>LLM: {config.badge}</span>
        <span className="sr-only"> — {detail}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-xl border p-3.5 ${config.classes} ${className}`}
    >
      <Icon
        className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconClasses}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-slate-100">{config.label}</p>
          <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
            {config.badge}
          </span>
        </div>
        <p className="mt-0.5 text-pretty text-xs leading-relaxed text-slate-300/90">
          {detail}
        </p>
      </div>
    </div>
  );
}
