import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  MessageSquare,
  Scale,
  SearchCheck,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { apiService } from '../api/apiService';
import { AgentBadge } from '../components/AgentBadge';
import { LoadingSpinner } from '../components/LoadingSpinner';
import type { AgentSettings, AuditLogEntry } from '../types';

interface AgentsProps {
  onNotify?: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message?: string,
  ) => void;
}

type AgentKey = keyof Omit<AgentSettings, 'severityThreshold'>;

interface AgentMeta {
  key: AgentKey;
  name: string;
  role: string;
  description: string;
  icon: LucideIcon;
  accent: string;
}

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

const AGENT_DEFINITIONS: AgentMeta[] = [
  {
    key: 'policyEnforcer',
    name: 'PolicyEnforcerAgent',
    role: 'Regulatory & Safety Rules',
    description:
      'Evaluates prompts and responses across GDPR, FISMA, EU AI Act, DSA, NIS2, ISO 42001, IEEE Ethics, and safety detectors.',
    icon: Scale,
    accent: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  },
  {
    key: 'verifier',
    name: 'VerifierAgent',
    role: 'Fact-Checking & Claims',
    description:
      'Checks high-risk factual claims via Perplexity when configured, falling back gracefully when offline.',
    icon: SearchCheck,
    accent: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  },
  {
    key: 'auditLogger',
    name: 'AuditLoggerAgent',
    role: 'Immutable Audit Trail',
    description:
      'Records structured governance events, severity scores, and human overrides for exportable compliance reports.',
    icon: FileText,
    accent: 'border-slate-500/30 bg-slate-500/10 text-slate-300',
  },
  {
    key: 'responseAgent',
    name: 'ResponseAgent',
    role: 'Safe Remediation Guidance',
    description:
      'Generates actionable remediation guidance and safer response alternatives when policy violations are triggered.',
    icon: Sparkles,
    accent: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  },
  {
    key: 'feedbackAgent',
    name: 'FeedbackAgent',
    role: 'Human-in-the-Loop Learning',
    description:
      'Captures reviewer ratings and flags to measure false positives and strengthen future evaluations.',
    icon: MessageSquare,
    accent: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
  },
];

export function Agents({ onNotify }: AgentsProps) {
  const [settings, setSettings] = useState<AgentSettings | null>(null);
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<AgentKey | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [nextSettings, nextLogs] = await Promise.all([
        apiService.getSettings(),
        apiService.getAuditLogs(),
      ]);
      if (!mountedRef.current) return;
      setSettings(nextSettings);
      setLogs(nextLogs);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Unable to fetch agent status.';
      setError(message);
      onNotify?.('error', 'Failed to load agents', message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleToggle = async (key: AgentKey, name: string) => {
    if (!settings || savingKey !== null) return;
    const nextEnabled = !settings[key].enabled;
    const nextSettings: AgentSettings = {
      ...settings,
      [key]: { enabled: nextEnabled },
    };
    setSavingKey(key);
    try {
      await apiService.updateSettings(nextSettings);
      if (!mountedRef.current) return;
      setSettings(nextSettings);
      onNotify?.(
        'success',
        `${name} ${nextEnabled ? 'enabled' : 'disabled'}`,
        'Pipeline updated for the next prompt.',
      );
    } catch (err) {
      if (!mountedRef.current) return;
      onNotify?.(
        'error',
        'Update failed',
        err instanceof Error ? err.message : 'Could not update agent state.',
      );
    } finally {
      if (mountedRef.current) setSavingKey(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading governance agents..." />
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="space-y-4">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
          Governance Agents
        </h1>
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200"
        >
          <span>{error ?? 'Unable to load agent configuration.'}</span>
          <button
            type="button"
            onClick={() => void loadData()}
            className={`min-h-[32px] rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30 ${FOCUS_RING}`}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
          Governance Agents
        </h1>
        <p className="mt-1 text-pretty text-sm text-slate-400">
          Inspect live execution counts and toggle individual agents in the 5-agent pipeline.
        </p>
      </header>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {AGENT_DEFINITIONS.map((agent) => {
          const Icon = agent.icon;
          const enabled = settings[agent.key].enabled;
          const actionCount = logs.filter(
            (entry) => entry.agentName === agent.name,
          ).length;
          const headingId = `agent-heading-${agent.key}`;

          return (
            <article
              key={agent.key}
              aria-labelledby={headingId}
              className="flex flex-col justify-between rounded-2xl border border-aegis-border bg-aegis-surface p-5 transition-colors hover:border-slate-700"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border ${agent.accent}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={agent.name}
                    disabled={savingKey !== null}
                    onClick={() => void handleToggle(agent.key, agent.name)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING} ${
                      enabled
                        ? 'border-emerald-500/50 bg-emerald-600'
                        : 'border-slate-500 bg-slate-800'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        enabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="mt-4">
                  <h2 id={headingId} className="inline-block">
                    <AgentBadge agentName={agent.name} size="md" />
                  </h2>
                  <p className="mt-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                    {agent.role}
                  </p>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-slate-300">
                    {agent.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-aegis-border pt-3 text-xs">
                <span className="font-mono tabular-nums text-slate-400">
                  {actionCount} {actionCount === 1 ? 'action' : 'actions'} logged
                </span>
                <span
                  className={`font-medium ${
                    enabled ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                >
                  {enabled ? 'Active' : 'Disabled'}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default Agents;
