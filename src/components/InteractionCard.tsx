import { useId, useState } from 'react';
import { format } from 'date-fns';
import { formatEventTime } from '../utils/formatEventTime';
import { formatInteractionId } from '../utils/formatInteractionId';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flag,
  ShieldAlert,
  ThumbsDown,
  ThumbsUp,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type {
  FeedbackRating,
  InteractionStatus,
  LLMInteraction,
} from '../types';
import { AgentBadge } from './AgentBadge';
import { SafetyBadge } from './SafetyBadge';

interface InteractionCardProps {
  interaction: LLMInteraction;
  onOverrideStatus?: (
    interactionId: string,
    status: InteractionStatus,
  ) => void | Promise<void>;
  onFeedback?: (
    interactionId: string,
    rating: FeedbackRating,
  ) => void | Promise<void>;
  defaultExpanded?: boolean;
  className?: string;
}

interface FeedbackOption {
  rating: FeedbackRating;
  label: string;
  icon: LucideIcon;
  activeClasses: string;
  hoverClass: string;
}

const FEEDBACK_OPTIONS: FeedbackOption[] = [
  {
    rating: 'positive',
    label: 'Positive feedback',
    icon: ThumbsUp,
    activeClasses: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
    hoverClass: 'hover:text-emerald-300',
  },
  {
    rating: 'negative',
    label: 'Negative feedback',
    icon: ThumbsDown,
    activeClasses: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
    hoverClass: 'hover:text-rose-300',
  },
  {
    rating: 'flag',
    label: 'Flag interaction',
    icon: Flag,
    activeClasses: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
    hoverClass: 'hover:text-amber-300',
  },
];

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

export function InteractionCard({
  interaction,
  onOverrideStatus,
  onFeedback,
  defaultExpanded = true,
  className = '',
}: InteractionCardProps) {
  const [showTrace, setShowTrace] = useState(false);
  const [showViolations, setShowViolations] = useState(defaultExpanded);
  const [pendingAction, setPendingAction] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const violationsPanelId = useId();
  const tracePanelId = useId();
  const feedbackLabelId = useId();

  const timestamp = toDate(interaction.timestamp);
  const hasValidDate = !Number.isNaN(timestamp.getTime());
  const currentRating = interaction.userFeedback?.rating;
  const shortId = formatInteractionId(interaction.id);

  const runAction = async (task: () => void | Promise<void>) => {
    if (pendingAction) return;
    setPendingAction(true);
    setActionError(null);
    try {
      await task();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : 'Could not update this interaction. Please try again.',
      );
    } finally {
      setPendingAction(false);
    }
  };

  return (
    <article
      aria-label={`Interaction ${shortId}`}
      className={`rounded-2xl border border-aegis-border bg-aegis-surface p-5 transition-colors hover:border-slate-700 ${className}`}
    >
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-aegis-border pb-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <SafetyBadge status={interaction.status} size="md" />
          <SafetyBadge
            level={interaction.severity}
            label={`Severity: ${interaction.severity}`}
          />
          {interaction.llmSource && (
            <span
              className={`rounded-full border px-2 py-0.5 font-mono text-[11px] uppercase tracking-wide ${
                interaction.llmSource === 'live'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              }`}
            >
              {interaction.llmSource}
              {interaction.llmModel ? ` · ${interaction.llmModel}` : ''}
            </span>
          )}
          {typeof interaction.latencyMs === 'number' && (
            <span className="font-mono text-[11px] tabular-nums text-slate-400">
              {interaction.latencyMs}ms
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span
            className="font-mono text-[11px] text-slate-400"
            title={`#${interaction.id}`}
          >
            #{shortId}
          </span>
          {hasValidDate && (
            <time
              dateTime={timestamp.toISOString()}
              title={format(timestamp, 'PPpp')}
              className="inline-flex items-center gap-1"
            >
              <Clock className="h-3 w-3" aria-hidden="true" />
              {formatEventTime(timestamp)}
            </time>
          )}
        </div>
      </header>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-xl border border-aegis-border bg-aegis-canvas p-3.5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Prompt Input
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
            {interaction.input}
          </p>
        </div>

        <div className="rounded-xl border border-aegis-border bg-aegis-canvas p-3.5">
          <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Model Response
          </p>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-300">
            {interaction.output}
          </p>
        </div>
      </div>

      {interaction.llmError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
        >
          <AlertTriangle
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <span>{interaction.llmError}</span>
        </div>
      )}

      {interaction.violations.length > 0 && (
        <section aria-label="Detected violations" className="mt-4">
          <button
            type="button"
            aria-expanded={showViolations}
            aria-controls={violationsPanelId}
            onClick={() => setShowViolations((prev) => !prev)}
            className={`flex w-full items-center justify-between rounded-xl border border-rose-500/25 bg-rose-500/5 px-3.5 py-2 text-left text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/10 ${FOCUS_RING}`}
          >
            <span className="inline-flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-400" aria-hidden="true" />
              {interaction.violations.length}{' '}
              {interaction.violations.length === 1 ? 'Violation' : 'Violations'}{' '}
              Detected
            </span>
            {showViolations ? (
              <ChevronUp className="h-4 w-4 text-rose-300" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4 text-rose-300" aria-hidden="true" />
            )}
          </button>

          <div
            id={violationsPanelId}
            hidden={!showViolations}
            className="mt-2.5 space-y-2.5"
          >
            {interaction.violations.map((violation) => (
              <div
                key={`${interaction.id}-${violation.type}-${violation.regulatoryFramework ?? ''}-${violation.description}`}
                className="rounded-xl border border-aegis-border bg-aegis-elevated/70 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-rose-300">
                      {violation.type.replace(/_/g, ' ')}
                    </span>
                    {violation.regulatoryFramework && (
                      <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                        {violation.regulatoryFramework}
                      </span>
                    )}
                    {violation.complianceLevel && (
                      <SafetyBadge level={violation.complianceLevel} />
                    )}
                  </div>
                  <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-slate-400">
                    <span>Severity {violation.severity.toFixed(1)}/10</span>
                    <span>
                      Conf {Math.round(violation.confidence * 100)}%
                    </span>
                  </div>
                </div>

                <p className="mt-2 text-xs font-medium text-slate-100">
                  {violation.description}
                </p>
                <p className="mt-1 text-pretty text-xs leading-relaxed text-slate-400">
                  {violation.reason}
                </p>

                {violation.remediationSteps &&
                  violation.remediationSteps.length > 0 && (
                    <div className="mt-2.5 border-t border-aegis-border pt-2">
                      <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Remediation Steps
                      </p>
                      <ul className="space-y-1">
                        {violation.remediationSteps.map((step) => (
                          <li
                            key={step}
                            className="flex items-start gap-1.5 text-xs text-slate-300"
                          >
                            <span
                              className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-aegis-cyan"
                              aria-hidden="true"
                            />
                            <span>{step}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
              </div>
            ))}
          </div>
        </section>
      )}

      {interaction.agentActions.length > 0 && (
        <section aria-label="Agent action trace" className="mt-3">
          <button
            type="button"
            aria-expanded={showTrace}
            aria-controls={tracePanelId}
            onClick={() => setShowTrace((prev) => !prev)}
            className={`inline-flex min-h-[28px] items-center gap-1.5 rounded-md px-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-200 ${FOCUS_RING}`}
          >
            {showTrace ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>
              Agent Trace ({interaction.agentActions.length}{' '}
              {interaction.agentActions.length === 1 ? 'action' : 'actions'})
            </span>
          </button>

          <ul
            id={tracePanelId}
            hidden={!showTrace}
            className="mt-2 space-y-2 rounded-xl border border-aegis-border bg-aegis-canvas/70 p-3"
          >
            {interaction.agentActions.map((agentAction) => (
              <li
                key={`${toDate(agentAction.timestamp).getTime()}-${agentAction.agentName}-${agentAction.action}-${agentAction.details}`}
                className="flex flex-col gap-1 text-xs sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex flex-wrap items-start gap-2">
                  <AgentBadge
                    agentName={agentAction.agentName}
                    action={agentAction.action}
                  />
                  <span className="text-slate-300">
                    {agentAction.details || agentAction.description}
                  </span>
                </div>
                {typeof agentAction.severity === 'number' && (
                  <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400">
                    sev {agentAction.severity.toFixed(1)}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {actionError && (
        <p role="alert" className="mt-3 text-xs text-rose-400">
          {actionError}
        </p>
      )}

      {(onOverrideStatus || onFeedback) && (
        <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-aegis-border pt-3.5">
          <div className="flex items-center gap-2">
            {onOverrideStatus && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    void runAction(() =>
                      onOverrideStatus(interaction.id, 'approved'),
                    )
                  }
                  disabled={pendingAction || interaction.status === 'approved'}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-[background-color,transform] duration-150 hover:bg-emerald-500/20 active:scale-[0.98] disabled:cursor-default disabled:opacity-45 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void runAction(() =>
                      onOverrideStatus(interaction.id, 'blocked'),
                    )
                  }
                  disabled={pendingAction || interaction.status === 'blocked'}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-[background-color,transform] duration-150 hover:bg-rose-500/20 active:scale-[0.98] disabled:cursor-default disabled:opacity-45 disabled:active:scale-100 motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
                >
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  Block
                </button>
              </>
            )}
          </div>

          {onFeedback && (
            <div
              role="group"
              aria-labelledby={feedbackLabelId}
              className="flex items-center gap-1.5"
            >
              <span
                id={feedbackLabelId}
                className="mr-1 text-[11px] text-slate-400"
              >
                Feedback:
              </span>
              {FEEDBACK_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isActive = currentRating === option.rating;
                return (
                  <button
                    key={option.rating}
                    type="button"
                    disabled={pendingAction}
                    aria-label={option.label}
                    aria-pressed={isActive}
                    onClick={() =>
                      void runAction(() =>
                        onFeedback(interaction.id, option.rating),
                      )
                    }
                    className={`flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg border p-1.5 transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING} ${
                      isActive
                        ? option.activeClasses
                        : `border-aegis-border bg-aegis-elevated text-slate-400 ${option.hoverClass}`
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}
        </footer>
      )}
    </article>
  );
}
