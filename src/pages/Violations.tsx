import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { format } from 'date-fns';
import {
  AlertOctagon,
  AlertTriangle,
  Download,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { apiService } from '../api/apiService';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { SafetyBadge } from '../components/SafetyBadge';
import { StatsCard } from '../components/StatsCard';
import { ViolationChart } from '../components/ViolationChart';
import type { ComplianceLevel, LLMInteraction, Violation } from '../types';
import { downloadCsv, downloadJson } from '../utils/exportUtils';
import { formatInteractionId } from '../utils/formatInteractionId';

interface ViolationsProps {
  onNotify?: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message?: string,
  ) => void;
}

interface ViolationRecord {
  id: string;
  interactionId: string;
  timestamp: Date;
  input: string;
  output: string;
  level: ComplianceLevel;
  violation: Violation;
}

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

function scoreToLevel(score: number): ComplianceLevel {
  if (score >= 9) return 'critical';
  if (score >= 7) return 'high';
  if (score >= 4) return 'medium';
  return 'low';
}

export function Violations({ onNotify }: ViolationsProps) {
  const [interactions, setInteractions] = useState<LLMInteraction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | ComplianceLevel>('all');
  const [frameworkFilter, setFrameworkFilter] = useState('all');
  const [selected, setSelected] = useState<ViolationRecord | null>(null);
  const searchId = useId();
  const typeId = useId();
  const severityId = useId();
  const frameworkId = useId();
  const modalTitleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadInteractions = useCallback(async () => {
    setLoading(true);
    try {
      const items = await apiService.getInteractions();
      if (!mountedRef.current) return;
      setInteractions(items);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Unable to fetch violations.';
      setError(message);
      onNotify?.('error', 'Failed to load violations', message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadInteractions();
  }, [loadInteractions]);

  useEffect(() => {
    if (!selected) {
      triggerRef.current?.focus();
      triggerRef.current = null;
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelected(null);
        return;
      }
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (!dialogRef.current.contains(active)) {
          event.preventDefault();
          first.focus();
        } else if (event.shiftKey && active === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [selected]);

  const records = useMemo<ViolationRecord[]>(() => {
    const flattened: ViolationRecord[] = [];
    for (const interaction of interactions) {
      const timestamp =
        interaction.timestamp instanceof Date
          ? interaction.timestamp
          : new Date(interaction.timestamp);
      interaction.violations.forEach((violation, idx) => {
        flattened.push({
          id: `${interaction.id}-${idx}-${violation.type}-${violation.regulatoryFramework ?? ''}-${violation.location ?? ''}`,
          interactionId: interaction.id,
          timestamp,
          input: interaction.input,
          output: interaction.output,
          level: violation.complianceLevel ?? scoreToLevel(violation.severity),
          violation,
        });
      });
    }
    return flattened;
  }, [interactions]);

  const availableTypes = useMemo(
    () => Array.from(new Set(records.map((r) => r.violation.type))).sort(),
    [records],
  );

  const availableFrameworks = useMemo(
    () =>
      Array.from(
        new Set(
          records
            .map((r) => r.violation.regulatoryFramework)
            .filter((value): value is string => Boolean(value)),
        ),
      ).sort(),
    [records],
  );

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      if (typeFilter !== 'all' && record.violation.type !== typeFilter) return false;
      if (severityFilter !== 'all' && record.level !== severityFilter) return false;
      if (
        frameworkFilter !== 'all' &&
        record.violation.regulatoryFramework !== frameworkFilter
      ) {
        return false;
      }
      if (!query) return true;
      return (
        record.violation.description.toLowerCase().includes(query) ||
        record.violation.reason.toLowerCase().includes(query) ||
        record.violation.type.toLowerCase().includes(query) ||
        (record.violation.regulatoryFramework ?? '').toLowerCase().includes(query) ||
        record.input.toLowerCase().includes(query)
      );
    });
  }, [records, search, typeFilter, severityFilter, frameworkFilter]);

  const counts = useMemo(() => {
    let critical = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    for (const r of records) {
      if (r.level === 'critical') critical += 1;
      else if (r.level === 'high') high += 1;
      else if (r.level === 'medium') medium += 1;
      else low += 1;
    }
    return { total: records.length, critical, high, medium, low };
  }, [records]);

  const chartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of filtered) {
      map.set(r.violation.type, (map.get(r.violation.type) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count);
  }, [filtered]);

  const handleExportCsv = () => {
    const rows = filtered.map((record) => ({
      interactionId: record.interactionId,
      timestamp: !Number.isNaN(record.timestamp.getTime())
        ? record.timestamp.toISOString()
        : '',
      type: record.violation.type,
      severityLevel: record.level,
      severityScore: record.violation.severity,
      confidence: Math.round(record.violation.confidence * 100),
      regulatoryFramework: record.violation.regulatoryFramework ?? '',
      description: record.violation.description,
      reason: record.violation.reason,
      remediationSteps: (record.violation.remediationSteps ?? []).join(' | '),
    }));
    const ok = downloadCsv(
      rows,
      `aegis-violations-${format(new Date(), 'yyyy-MM-dd')}.csv`,
    );
    if (ok) {
      onNotify?.('success', 'Report exported', `Saved ${rows.length} violations as CSV.`);
    } else {
      onNotify?.('warning', 'Nothing to export', 'No matching violations.');
    }
  };

  const handleExportJson = () => {
    if (filtered.length === 0) {
      onNotify?.('warning', 'Nothing to export', 'No matching violations.');
      return;
    }
    downloadJson(
      filtered.map((record) => ({
        interactionId: record.interactionId,
        timestamp: record.timestamp,
        severityLevel: record.level,
        ...record.violation,
        input: record.input,
        output: record.output,
      })),
      `aegis-violations-${format(new Date(), 'yyyy-MM-dd')}.json`,
    );
    onNotify?.(
      'success',
      'Report exported',
      `Saved ${filtered.length} violations as JSON.`,
    );
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
            Violations Explorer
          </h1>
          <p className="mt-1 text-pretty text-sm text-slate-400">
            Investigate regulatory findings, inspect remediation checklists, and export compliance reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aegis-border bg-aegis-surface px-3.5 py-2 text-xs font-medium text-slate-200 transition-[background-color,border-color,transform] duration-150 hover:border-slate-600 hover:bg-aegis-elevated active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <Download className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-[background-color,transform] duration-150 hover:bg-indigo-500 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </header>

      <section
        aria-label="Severity breakdown"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
      >
        <StatsCard
          title="Total"
          value={counts.total}
          icon={ShieldAlert}
          accent="indigo"
          className="col-span-2 sm:col-span-1"
        />
        <StatsCard title="Critical" value={counts.critical} icon={AlertOctagon} accent="rose" />
        <StatsCard title="High" value={counts.high} icon={AlertTriangle} accent="amber" />
        <StatsCard title="Medium" value={counts.medium} icon={ShieldAlert} accent="cyan" />
        <StatsCard title="Low" value={counts.low} icon={ShieldCheck} accent="emerald" />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <section aria-labelledby="distribution-heading" className="min-w-0 xl:col-span-1">
          <h2
            id="distribution-heading"
            className="mb-3 text-sm font-semibold text-slate-100"
          >
            Distribution by Type
          </h2>
          <ViolationChart data={chartData} variant="doughnut" height={280} />
        </section>

        <div className="min-w-0 space-y-4 xl:col-span-2">
          <div className="space-y-3 rounded-2xl border border-aegis-border bg-aegis-surface p-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative sm:col-span-2 lg:col-span-1">
                <label htmlFor={searchId} className="sr-only">
                  Search violations
                </label>
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id={searchId}
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search..."
                  className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-400 ${FOCUS_RING}`}
                />
              </div>

              <div>
                <label htmlFor={typeId} className="sr-only">
                  Filter by type
                </label>
                <select
                  id={typeId}
                  value={typeFilter}
                  onChange={(event) => setTypeFilter(event.target.value)}
                  className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas px-3 py-2 text-sm text-slate-100 ${FOCUS_RING}`}
                >
                  <option value="all">All Types</option>
                  {availableTypes.map((type) => (
                    <option key={type} value={type}>
                      {type.replace(/_/g, ' ').toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor={severityId} className="sr-only">
                  Filter by severity
                </label>
                <select
                  id={severityId}
                  value={severityFilter}
                  onChange={(event) =>
                    setSeverityFilter(event.target.value as 'all' | ComplianceLevel)
                  }
                  className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas px-3 py-2 text-sm text-slate-100 ${FOCUS_RING}`}
                >
                  <option value="all">All Severities</option>
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              <div>
                <label htmlFor={frameworkId} className="sr-only">
                  Filter by framework
                </label>
                <select
                  id={frameworkId}
                  value={frameworkFilter}
                  onChange={(event) => setFrameworkFilter(event.target.value)}
                  className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas px-3 py-2 text-sm text-slate-100 ${FOCUS_RING}`}
                >
                  <option value="all">All Frameworks</option>
                  {availableFrameworks.map((framework) => (
                    <option key={framework} value={framework}>
                      {framework}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="text-xs text-slate-400"
            >
              Showing{' '}
              <span className="font-mono tabular-nums text-slate-200">
                {filtered.length}
              </span>{' '}
              {filtered.length === 1 ? 'violation' : 'violations'}
            </p>
          </div>

          {loading ? (
            <div className="flex min-h-[240px] items-center justify-center">
              <LoadingSpinner size="lg" label="Loading violations..." />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200"
            >
              <span>{error}</span>
              <button
                type="button"
                onClick={() => void loadInteractions()}
                className={`min-h-[32px] rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30 ${FOCUS_RING}`}
              >
                Retry
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No matching violations"
              description="Adjust your filters or submit a test prompt in Live Monitor."
              headingLevel="h2"
            />
          ) : (
            <ul className="space-y-3">
              {filtered.map((record) => (
                <li key={record.id}>
                  <button
                    type="button"
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setSelected(record);
                    }}
                    className={`w-full rounded-2xl border border-aegis-border bg-aegis-surface p-4 text-left transition-colors hover:border-slate-600 hover:bg-aegis-elevated/60 ${FOCUS_RING}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <SafetyBadge level={record.level} />
                        <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-[11px] font-semibold uppercase text-rose-300">
                          {record.violation.type.replace(/_/g, ' ')}
                        </span>
                        {record.violation.regulatoryFramework && (
                          <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                            {record.violation.regulatoryFramework}
                          </span>
                        )}
                      </div>
                      <span className="font-mono text-xs tabular-nums text-slate-400">
                        {record.violation.severity.toFixed(1)}/10 ·{' '}
                        {Math.round(record.violation.confidence * 100)}% conf
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-medium text-slate-100">
                      {record.violation.description}
                    </p>
                    <p className="mt-1 line-clamp-2 text-xs text-slate-400">
                      {record.violation.reason}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={modalTitleId}
          onClick={() => setSelected(null)}
          className="aegis-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
            className="aegis-modal-enter max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-aegis-border bg-aegis-surface p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-aegis-border pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <SafetyBadge level={selected.level} size="md" />
                  <span className="rounded bg-rose-500/15 px-2 py-0.5 font-mono text-xs font-semibold uppercase text-rose-300">
                    {selected.violation.type.replace(/_/g, ' ')}
                  </span>
                  {selected.violation.regulatoryFramework && (
                    <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-xs font-medium text-indigo-300">
                      {selected.violation.regulatoryFramework}
                    </span>
                  )}
                </div>
                <h2
                  id={modalTitleId}
                  className="mt-3 text-lg font-semibold text-slate-100"
                >
                  {selected.violation.description}
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close violation details"
                className={`flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border border-aegis-border text-slate-400 transition-[background-color,color,transform] duration-150 hover:bg-aegis-elevated hover:text-slate-100 active:scale-[0.96] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="min-w-0 rounded-xl border border-aegis-border bg-aegis-canvas p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Severity
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-100">
                    {selected.violation.severity.toFixed(1)}/10
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-aegis-border bg-aegis-canvas p-3">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Confidence
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-100">
                    {Math.round(selected.violation.confidence * 100)}%
                  </p>
                </div>
                <div className="col-span-2 min-w-0 rounded-xl border border-aegis-border bg-aegis-canvas p-3 sm:col-span-1">
                  <p className="text-[11px] uppercase tracking-wider text-slate-400">
                    Interaction
                  </p>
                  <p
                    className="mt-1 truncate font-mono text-sm font-semibold text-slate-100"
                    title={`#${selected.interactionId}`}
                  >
                    #{formatInteractionId(selected.interactionId)}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Policy Rationale
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {selected.violation.reason}
                </p>
              </div>

              {selected.violation.remediationSteps &&
                selected.violation.remediationSteps.length > 0 && (
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Remediation Checklist
                    </h3>
                    <ul className="mt-2 space-y-2 rounded-xl border border-aegis-border bg-aegis-canvas p-3.5">
                      {selected.violation.remediationSteps.map((step) => (
                        <li
                          key={step}
                          className="flex items-start gap-2 text-sm text-slate-200"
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

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-aegis-border bg-aegis-canvas p-3.5">
                  <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Source Prompt
                  </h3>
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-200">
                    {selected.input}
                  </p>
                </div>
                <div className="rounded-xl border border-aegis-border bg-aegis-canvas p-3.5">
                  <h3 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Model Response
                  </h3>
                  <p className="whitespace-pre-wrap text-xs leading-relaxed text-slate-300">
                    {selected.output}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Violations;
