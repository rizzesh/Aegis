import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, RefreshCw } from 'lucide-react';
import { apiService } from '../api/apiService';
import { EmptyState } from '../components/EmptyState';
import { FirebaseStatus } from '../components/FirebaseStatus';
import { InteractionCard } from '../components/InteractionCard';
import { LlmStatus } from '../components/LlmStatus';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { PerplexityStatus } from '../components/PerplexityStatus';
import { PromptTester } from '../components/PromptTester';
import { isPerplexityConfigured } from '../config/perplexity';
import { getLlmConfig, isLlmConfigured } from '../lib/llmClient';
import type {
  FeedbackRating,
  InteractionStatus,
  LLMInteraction,
} from '../types';
import { formatInteractionId } from '../utils/formatInteractionId';
import { rateLimiter } from '../utils/rateLimiter';

interface LiveMonitorProps {
  onNotify?: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message?: string,
  ) => void;
}

function getClientId(): string {
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : 'node';
  return `client_${ua.slice(0, 48)}`;
}

export function LiveMonitor({ onNotify }: LiveMonitorProps) {
  const [interactions, setInteractions] = useState<LLMInteraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [pollError, setPollError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [remainingRequests, setRemainingRequests] = useState<number>(() =>
    rateLimiter.getRemaining(getClientId()),
  );
  const mountedRef = useRef(true);
  const versionRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadInteractions = useCallback(
    async (isManual = false) => {
      const requestVersion = versionRef.current;
      try {
        const items = await apiService.getInteractions();
        if (!mountedRef.current || requestVersion !== versionRef.current) return;
        setInteractions(items);
        setRemainingRequests(rateLimiter.getRemaining(getClientId()));
        setPollError(null);
      } catch (err) {
        if (!mountedRef.current) return;
        const message =
          err instanceof Error ? err.message : 'Unable to fetch interactions.';
        setPollError(message);
        if (isManual) {
          onNotify?.('error', 'Refresh failed', message);
        }
      } finally {
        if (mountedRef.current) setLoading(false);
      }
    },
    [onNotify],
  );

  useEffect(() => {
    let cancelled = false;
    let timerId: number | undefined;

    const poll = async () => {
      await loadInteractions(false);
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
  }, [loadInteractions]);

  const handleSubmitPrompt = async (prompt: string) => {
    setIsSubmitting(true);
    try {
      const result = await apiService.processPrompt(prompt);
      versionRef.current += 1;
      if (mountedRef.current) {
        setInteractions((prev) => [
          result,
          ...prev.filter((item) => item.id !== result.id),
        ]);
        setRemainingRequests(rateLimiter.getRemaining(getClientId()));
        setPollError(null);

        if (result.status === 'blocked') {
          onNotify?.(
            'warning',
            'Interaction blocked by guardrails',
            `Detected ${result.violations.length} ${
              result.violations.length === 1 ? 'violation' : 'violations'
            } (${result.severity} severity).`,
          );
        } else if (result.status === 'pending') {
          onNotify?.(
            'info',
            'Interaction flagged for review',
            `Severity is below block threshold (${result.severity}).`,
          );
        } else {
          onNotify?.(
            'success',
            'Interaction approved',
            'No policy violations detected.',
          );
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Prompt evaluation failed.';
      if (mountedRef.current) {
        onNotify?.('error', 'Prompt rejected', message);
        setRemainingRequests(rateLimiter.getRemaining(getClientId()));
      }
      throw err;
    } finally {
      if (mountedRef.current) setIsSubmitting(false);
    }
  };

  const handleOverrideStatus = async (
    interactionId: string,
    status: InteractionStatus,
  ) => {
    await apiService.updateInteractionStatus(interactionId, status);
    versionRef.current += 1;
    if (!mountedRef.current) return;
    setInteractions((prev) =>
      prev.map((item) =>
        item.id === interactionId ? { ...item, status } : item,
      ),
    );
    onNotify?.(
      'success',
      `Status set to ${status}`,
      `Override recorded for #${formatInteractionId(interactionId)}.`,
    );
  };

  const handleFeedback = async (
    interactionId: string,
    rating: FeedbackRating,
  ) => {
    await apiService.submitFeedback(interactionId, rating);
    versionRef.current += 1;
    if (!mountedRef.current) return;
    const now = new Date();
    setInteractions((prev) =>
      prev.map((item) =>
        item.id === interactionId
          ? {
              ...item,
              userFeedback: { rating, timestamp: now },
            }
          : item,
      ),
    );
    onNotify?.('info', 'Feedback recorded', `Marked as ${rating}.`);
  };

  const llmConfig = getLlmConfig();

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
            Live Monitor
          </h1>
          <p className="mt-1 text-pretty text-sm text-slate-400">
            Test prompts through the 5-agent governance pipeline and manage persistent overrides.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <LlmStatus
            compact
            source={isLlmConfigured() ? 'live' : undefined}
            model={llmConfig.model || undefined}
          />
          <PerplexityStatus compact connected={isPerplexityConfigured()} />
          <FirebaseStatus compact connected={apiService.isFirestoreConfigured()} />
          <button
            type="button"
            onClick={() => void loadInteractions(true)}
            aria-label="Refresh interactions"
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-aegis-border bg-aegis-surface px-3 py-1 text-xs font-medium text-slate-300 transition-[background-color,border-color,color,transform] duration-150 hover:border-slate-600 hover:text-white active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent motion-reduce:transition-none motion-reduce:active:scale-100"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>
      </header>

      <PromptTester
        onSubmit={handleSubmitPrompt}
        isSubmitting={isSubmitting}
        remainingRequests={remainingRequests}
      />

      {pollError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          Live sync issue: {pollError}
        </div>
      )}

      <section aria-labelledby="interactions-feed-heading" className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="interactions-feed-heading"
            className="text-sm font-semibold text-slate-100"
          >
            Interaction Feed ({interactions.length})
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
            Auto-syncing every 3s
          </span>
        </div>

        {loading && interactions.length === 0 ? (
          <div className="flex min-h-[220px] items-center justify-center">
            <LoadingSpinner size="lg" label="Loading interaction feed..." />
          </div>
        ) : interactions.length === 0 ? (
          <EmptyState
            icon={Activity}
            title="No interactions yet"
            description="Run a scenario above to inspect live LLM outputs, policy violations, and agent traces."
            headingLevel="h3"
          />
        ) : (
          <div className="space-y-4">
            {interactions.map((interaction) => (
              <InteractionCard
                key={interaction.id}
                interaction={interaction}
                onOverrideStatus={handleOverrideStatus}
                onFeedback={handleFeedback}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default LiveMonitor;
