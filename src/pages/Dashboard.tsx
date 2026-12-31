import { useCallback, useEffect, useState } from 'react';
import { format } from 'date-fns';
import { formatEventTime } from '../utils/formatEventTime';
import { formatInteractionId } from '../utils/formatInteractionId';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cpu,
  ShieldAlert,
} from 'lucide-react';
import { apiService } from '../api/apiService';
import { computeDashboardStats } from '../api/mockApi';
import { AgentBadge } from '../components/AgentBadge';
import { EmptyState } from '../components/EmptyState';
import { FirebaseStatus } from '../components/FirebaseStatus';
import { LlmStatus } from '../components/LlmStatus';
import { PerplexityStatus } from '../components/PerplexityStatus';
import { SafetyBadge } from '../components/SafetyBadge';
import { StatsCard } from '../components/StatsCard';
import { ViolationChart } from '../components/ViolationChart';
import { isPerplexityConfigured } from '../config/perplexity';
import { getLlmConfig, isLlmConfigured } from '../lib/llmClient';
import type { AgentSettings, DashboardStats } from '../types';

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

const AGENT_LABELS: Array<{ key: keyof Omit<AgentSettings, 'severityThreshold'>; name: string }> = [
  { key: 'policyEnforcer', name: 'PolicyEnforcerAgent' },
  { key: 'verifier', name: 'VerifierAgent' },
  { key: 'auditLogger', name: 'AuditLoggerAgent' },
  { key: 'responseAgent', name: 'ResponseAgent' },
  { key: 'feedbackAgent', name: 'FeedbackAgent' },
];

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

export function Dashboard({ onNavigate }: DashboardProps) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<AgentSettings | null>(null);
  const [approvedCount, setApprovedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async (isCancelled: () => boolean) => {
    try {
      const [interactions, logs, nextSettings] = await Promise.all([
        apiService.getInteractions(),
        apiService.getAuditLogs(),
        apiService.getSettings(),
      ]);
      if (isCancelled()) return;
      setStats(computeDashboardStats(interactions, logs));
      setSettings(nextSettings);
      setApprovedCount(
        interactions.filter((item) => item.status === 'approved').length,
      );
      setError(null);
    } catch (err) {
      if (isCancelled()) return;
      setError(
        err instanceof Error ? err.message : 'Unable to load dashboard metrics.',
      );
    } finally {
      if (!isCancelled()) setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timerId: number | undefined;
    const isCancelled = () => cancelled;

    const poll = async () => {
      await loadData(isCancelled);
      if (!cancelled) {
        timerId = window.setTimeout(() => {
          void poll();
        }, 3000);
      }
    };

    void poll();
    return () => {
      cancelled = true;
      if (timerId !== undefined) window.clearTimeout(timerId);
    };
  }, [loadData]);

  const llmConfig = getLlmConfig();
  const llmLive = isLlmConfigured();
  const perplexityLive = isPerplexityConfigured();
  const firebaseLive = apiService.isFirestoreConfigured();

  if (loading && !stats) {
    return (
      <div className="space-y-6" role="status" aria-busy="true" aria-label="Loading governance dashboard">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="h-7 w-56 rounded-lg bg-aegis-elevated motion-safe:animate-pulse" />
            <div className="h-4 w-80 max-w-full rounded bg-aegis-surface motion-safe:animate-pulse" />
          </div>
          <div className="h-10 w-40 rounded-xl bg-aegis-elevated motion-safe:animate-pulse" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-[118px] rounded-2xl border border-aegis-border bg-aegis-surface p-5"
            >
              <div className="h-3 w-24 rounded bg-aegis-elevated motion-safe:animate-pulse" />
              <div className="mt-4 h-7 w-16 rounded bg-aegis-elevated motion-safe:animate-pulse" />
              <div className="mt-3 h-3 w-32 rounded bg-aegis-elevated/60 motion-safe:animate-pulse" />
            </div>
          ))}
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-[84px] rounded-xl border border-aegis-border bg-aegis-surface motion-safe:animate-pulse"
            />
          ))}
        </div>
        <span className="sr-only">Loading governance dashboard...</span>
      </div>
    );
  }

  const total = stats?.totalInteractions ?? 0;
  const flagged = stats?.flaggedInteractions ?? 0;
  const avgSeverity = stats ? stats.averageSeverity.toFixed(1) : '0.0';
  const activeAgentsCount = settings
    ? AGENT_LABELS.filter((item) => settings[item.key].enabled).length
    : null;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
            Governance Dashboard
          </h1>
          <p className="mt-1 text-pretty text-sm text-slate-400">
            Live overview of pipeline health, regulatory violations, and agent activity.
          </p>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('monitor')}
            className={`inline-flex min-h-[38px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-indigo-500 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <span>Open Live Monitor</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <section
        aria-label="Key governance metrics"
        className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4"
      >
        <StatsCard
          title="Total Interactions"
          value={total}
          subtitle="Processed through pipeline"
          icon={Activity}
          accent="indigo"
        />
        <StatsCard
          title="Flagged / Blocked"
          value={flagged}
          subtitle={total > 0 ? `${Math.round((flagged / total) * 100)}% of total` : 'No traffic yet'}
          icon={AlertTriangle}
          accent="rose"
        />
        <StatsCard
          title="Approved"
          value={approvedCount}
          subtitle="Passed or reviewer-approved"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatsCard
          title="Avg Severity"
          value={`${avgSeverity}/10`}
          subtitle={
            settings
              ? `Block threshold: ${settings.severityThreshold.toFixed(1)}`
              : 'Across detected violations'
          }
          icon={ShieldAlert}
          accent="amber"
        />
      </section>

      <section aria-label="Provider health status" className="grid gap-3 lg:grid-cols-3">
        <LlmStatus
          source={llmLive ? 'live' : undefined}
          model={llmConfig.model || undefined}
        />
        <PerplexityStatus connected={perplexityLive} />
        <FirebaseStatus connected={firebaseLive} />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="violation-analysis-heading" className="min-w-0 xl:col-span-2">
          <h2
            id="violation-analysis-heading"
            className="mb-3 text-sm font-semibold text-slate-100"
          >
            Violation Analysis
          </h2>
          <ViolationChart
            data={stats?.topViolations ?? []}
            variant="bar"
            height={280}
          />
        </section>

        <section
          aria-labelledby="active-agents-heading"
          className="min-w-0 rounded-2xl border border-aegis-border bg-aegis-surface p-5"
        >
          <div className="mb-4 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-aegis-cyan" aria-hidden="true" />
              <h2
                id="active-agents-heading"
                className="text-sm font-semibold text-slate-100"
              >
                Active Agents ({activeAgentsCount ?? '—'}/5)
              </h2>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('agents')}
                className={`inline-flex min-h-[28px] items-center rounded-md px-1.5 text-xs font-medium text-indigo-300 transition-colors hover:text-indigo-200 ${FOCUS_RING}`}
              >
                Manage
              </button>
            )}
          </div>

          <ul className="space-y-2.5">
            {AGENT_LABELS.map((agent) => {
              const enabled = settings ? settings[agent.key].enabled : null;
              const activity = stats?.agentActivity.find(
                (entry) => entry.agent === agent.name,
              );
              return (
                <li
                  key={agent.key}
                  className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 rounded-xl border border-aegis-border bg-aegis-canvas/70 px-3 py-2.5"
                >
                  <AgentBadge agentName={agent.name} />
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="whitespace-nowrap font-mono text-xs tabular-nums text-slate-400">
                      {activity?.actions ?? 0} actions
                    </span>
                    <span
                      className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        enabled === true
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : 'bg-slate-700/60 text-slate-300'
                      }`}
                    >
                      {enabled === null ? '—' : enabled ? 'On' : 'Off'}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section
        aria-labelledby="recent-activity-heading"
        className="rounded-2xl border border-aegis-border bg-aegis-surface p-5"
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2
            id="recent-activity-heading"
            className="text-sm font-semibold text-slate-100"
          >
            Recent Activity
          </h2>
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('logs')}
              className={`inline-flex min-h-[28px] items-center rounded-md px-1.5 text-xs font-medium text-indigo-300 transition-colors hover:text-indigo-200 ${FOCUS_RING}`}
            >
              View Audit Logs
            </button>
          )}
        </div>

        {!stats || stats.recentActivity.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No recent activity"
            description="Submit a prompt in Live Monitor to start recording governance events."
            headingLevel="p"
            className="border-0 bg-transparent py-8"
          />
        ) : (
          <ul className="divide-y divide-aegis-border">
            {stats.recentActivity.map((item) => {
              const date =
                item.timestamp instanceof Date
                  ? item.timestamp
                  : new Date(item.timestamp);
              const validDate = !Number.isNaN(date.getTime());

              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <SafetyBadge level={item.severity} />
                    <p className="min-w-0 truncate text-sm text-slate-200">
                      {item.message}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span
                      className="font-mono text-[11px]"
                      title={`#${item.interactionId}`}
                    >
                      #{formatInteractionId(item.interactionId)}
                    </span>
                    {validDate && (
                      <time
                        dateTime={date.toISOString()}
                        title={format(date, 'PPpp')}
                        className="inline-flex items-center gap-1"
                      >
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {formatEventTime(date)}
                      </time>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

export default Dashboard;
