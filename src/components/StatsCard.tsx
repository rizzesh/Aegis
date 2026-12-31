import { TrendingDown, TrendingUp, type LucideIcon } from 'lucide-react';

type StatsAccent = 'indigo' | 'cyan' | 'emerald' | 'amber' | 'rose';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  accent?: StatsAccent;
  trend?: {
    value: string;
    positive?: boolean;
  };
  className?: string;
}

const ACCENT_STYLES: Record<StatsAccent, { chip: string; icon: string }> = {
  indigo: {
    chip: 'border-indigo-500/25 bg-indigo-500/10',
    icon: 'text-indigo-400',
  },
  cyan: {
    chip: 'border-cyan-500/25 bg-cyan-500/10',
    icon: 'text-cyan-400',
  },
  emerald: {
    chip: 'border-emerald-500/25 bg-emerald-500/10',
    icon: 'text-emerald-400',
  },
  amber: {
    chip: 'border-amber-500/25 bg-amber-500/10',
    icon: 'text-amber-400',
  },
  rose: {
    chip: 'border-rose-500/25 bg-rose-500/10',
    icon: 'text-rose-400',
  },
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = 'indigo',
  trend,
  className = '',
}: StatsCardProps) {
  const style = ACCENT_STYLES[accent];
  const trendClasses =
    trend?.positive === true
      ? 'bg-emerald-500/10 text-emerald-400'
      : trend?.positive === false
        ? 'bg-rose-500/10 text-rose-400'
        : 'bg-slate-500/15 text-slate-300';

  return (
    <div
      className={`rounded-2xl border border-aegis-border bg-aegis-surface p-4 transition-colors hover:border-slate-700 sm:p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-balance text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-slate-100 tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${style.chip}`}
        >
          <Icon className={`h-5 w-5 ${style.icon}`} aria-hidden="true" />
        </div>
      </div>

      {(subtitle || trend) && (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-medium tabular-nums ${trendClasses}`}
            >
              {trend.positive === true && (
                <>
                  <TrendingUp className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">Positive trend: </span>
                </>
              )}
              {trend.positive === false && (
                <>
                  <TrendingDown className="h-3 w-3" aria-hidden="true" />
                  <span className="sr-only">Negative trend: </span>
                </>
              )}
              <span>{trend.value}</span>
            </span>
          )}
          {subtitle && (
            <span className="text-pretty text-slate-400">{subtitle}</span>
          )}
        </div>
      )}
    </div>
  );
}
