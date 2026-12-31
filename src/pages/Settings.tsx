import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { RotateCcw, Save, Shield } from 'lucide-react';
import { apiService } from '../api/apiService';
import { FirebaseStatus } from '../components/FirebaseStatus';
import { LlmStatus } from '../components/LlmStatus';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { PerplexityStatus } from '../components/PerplexityStatus';
import { isPerplexityConfigured } from '../config/perplexity';
import { getLlmConfig, isLlmConfigured } from '../lib/llmClient';
import type { AgentSettings } from '../types';

interface SettingsProps {
  onNotify?: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message?: string,
  ) => void;
}

type AgentKey = keyof Omit<AgentSettings, 'severityThreshold'>;

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

const DEFAULT_SETTINGS: AgentSettings = {
  policyEnforcer: { enabled: true },
  verifier: { enabled: true },
  auditLogger: { enabled: true },
  responseAgent: { enabled: true },
  feedbackAgent: { enabled: true },
  severityThreshold: 7.0,
};

const AGENT_TOGGLES: Array<{ key: AgentKey; label: string; description: string }> = [
  {
    key: 'policyEnforcer',
    label: 'Policy Enforcer',
    description: 'Runs regulatory, framework, and safety policy detectors.',
  },
  {
    key: 'verifier',
    label: 'Verifier Agent',
    description: 'Fact-checks high-risk claims via Perplexity when configured.',
  },
  {
    key: 'auditLogger',
    label: 'Audit Logger',
    description: 'Persists audit trail entries for CSV and JSON exports.',
  },
  {
    key: 'responseAgent',
    label: 'Response Agent',
    description: 'Suggests remediation steps and safe fallback phrasing.',
  },
  {
    key: 'feedbackAgent',
    label: 'Feedback Agent',
    description: 'Logs human reviewer ratings and flags.',
  },
];

export function Settings({ onNotify }: SettingsProps) {
  const [settings, setSettings] = useState<AgentSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const sliderId = useId();
  const sliderDescId = useId();
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const current = await apiService.getSettings();
      if (!mountedRef.current) return;
      setSettings(current);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Unable to fetch settings.';
      setError(message);
      onNotify?.('error', 'Failed to load settings', message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    if (!settings || saving) return;
    setSaving(true);
    try {
      await apiService.updateSettings(settings);
      if (!mountedRef.current) return;
      onNotify?.(
        'success',
        'Settings saved',
        `Block threshold set to ${settings.severityThreshold.toFixed(1)}/10.`,
      );
    } catch (err) {
      if (!mountedRef.current) return;
      onNotify?.(
        'error',
        'Save failed',
        err instanceof Error ? err.message : 'Could not persist settings.',
      );
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  const handleReset = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await apiService.updateSettings(DEFAULT_SETTINGS);
      if (!mountedRef.current) return;
      setSettings(DEFAULT_SETTINGS);
      onNotify?.('info', 'Defaults restored', 'All agents enabled; threshold 7.0.');
    } catch (err) {
      if (!mountedRef.current) return;
      onNotify?.(
        'error',
        'Reset failed',
        err instanceof Error ? err.message : 'Could not reset settings.',
      );
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[320px] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading settings..." />
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="space-y-4">
        <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
          Settings
        </h1>
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200"
        >
          <span>{error ?? 'Unable to load settings.'}</span>
          <button
            type="button"
            onClick={() => void loadSettings()}
            className={`min-h-[32px] rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30 ${FOCUS_RING}`}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const enabledCount = AGENT_TOGGLES.filter(
    (item) => settings[item.key].enabled,
  ).length;
  const llmConfig = getLlmConfig();
  const firestoreActive = apiService.isFirestoreConfigured();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
            Settings
          </h1>
          <p className="mt-1 text-pretty text-sm text-slate-400">
            Configure provider integrations, active agents, and the automatic severity block threshold.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleReset()}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aegis-border bg-aegis-surface px-3.5 py-2 text-xs font-medium text-slate-200 transition-[background-color,border-color,transform] duration-150 hover:border-slate-600 hover:bg-aegis-elevated active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white transition-[background-color,transform] duration-150 hover:bg-indigo-500 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas disabled:opacity-50 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>
      </header>

      <section aria-labelledby="provider-status-heading" className="space-y-3">
        <h2
          id="provider-status-heading"
          className="text-sm font-semibold text-slate-100"
        >
          Provider Connections
        </h2>
        <div className="grid gap-3 lg:grid-cols-3">
          <LlmStatus
            source={isLlmConfigured() ? 'live' : undefined}
            model={llmConfig.model || undefined}
          />
          <PerplexityStatus connected={isPerplexityConfigured()} />
          <FirebaseStatus connected={firestoreActive} />
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section
          aria-labelledby="agent-controls-heading"
          className="rounded-2xl border border-aegis-border bg-aegis-surface p-5 xl:col-span-2"
        >
          <h2
            id="agent-controls-heading"
            className="text-sm font-semibold text-slate-100"
          >
            Pipeline Agents
          </h2>
          <ul className="mt-4 divide-y divide-aegis-border">
            {AGENT_TOGGLES.map((item) => {
              const enabled = settings[item.key].enabled;
              const descId = `settings-agent-desc-${item.key}`;
              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-100">
                      {item.label}
                    </p>
                    <p id={descId} className="text-xs text-slate-400">
                      {item.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={item.label}
                    aria-describedby={descId}
                    disabled={saving}
                    onClick={() =>
                      setSettings((prev) =>
                        prev
                          ? { ...prev, [item.key]: { enabled: !prev[item.key].enabled } }
                          : prev,
                      )
                    }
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
                </li>
              );
            })}
          </ul>
        </section>

        <div className="space-y-4">
          <section
            aria-labelledby="threshold-heading"
            className="rounded-2xl border border-aegis-border bg-aegis-surface p-5"
          >
            <h2
              id="threshold-heading"
              className="text-sm font-semibold text-slate-100"
            >
              Severity Block Threshold
            </h2>
            <p id={sliderDescId} className="mt-1 text-xs leading-relaxed text-slate-400">
              Interactions scoring at or above this value are automatically marked{' '}
              <span className="font-mono text-rose-300">blocked</span>; lower scores stay{' '}
              <span className="font-mono text-amber-300">pending</span> for review.
            </p>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs">
                <label htmlFor={sliderId} className="font-medium text-slate-300">
                  Auto-block score
                </label>
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono font-semibold tabular-nums text-indigo-200">
                  {settings.severityThreshold.toFixed(1)} / 10
                </span>
              </div>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={10}
                step={0.5}
                disabled={saving}
                aria-describedby={sliderDescId}
                aria-valuetext={`${settings.severityThreshold.toFixed(1)} out of 10`}
                value={settings.severityThreshold}
                onChange={(event) =>
                  setSettings((prev) =>
                    prev
                      ? { ...prev, severityThreshold: Number(event.target.value) }
                      : prev,
                  )
                }
                className={`w-full rounded accent-indigo-500 disabled:opacity-50 ${FOCUS_RING}`}
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-slate-400">
                <span>0.0 (Strict)</span>
                <span>5.0</span>
                <span>10.0 (Permissive)</span>
              </div>
            </div>
          </section>

          <section
            aria-labelledby="protection-summary-heading"
            className="rounded-2xl border border-aegis-border bg-aegis-surface p-5"
          >
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-aegis-cyan" aria-hidden="true" />
              <h2
                id="protection-summary-heading"
                className="text-sm font-semibold text-slate-100"
              >
                System Protection Summary
              </h2>
            </div>
            <dl className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Active agents</dt>
                <dd className="font-mono tabular-nums text-slate-100">
                  {enabledCount} / {AGENT_TOGGLES.length}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Block threshold</dt>
                <dd className="font-mono tabular-nums text-slate-100">
                  {settings.severityThreshold.toFixed(1)} / 10
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-slate-400">Persistence</dt>
                <dd className="text-slate-100">
                  {firestoreActive ? 'Firestore Cloud' : 'In-Memory Store'}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Settings;
