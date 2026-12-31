import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { format } from 'date-fns';
import { Download, FileJson, FileSpreadsheet, FileText, Search } from 'lucide-react';
import { apiService } from '../api/apiService';
import { AgentBadge } from '../components/AgentBadge';
import { EmptyState } from '../components/EmptyState';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { SafetyBadge } from '../components/SafetyBadge';
import type {
  AuditLogEntry,
  ComplianceLevel,
  InteractionStatus,
  LLMInteraction,
} from '../types';
import { downloadCsv, downloadJson } from '../utils/exportUtils';
import { formatInteractionId } from '../utils/formatInteractionId';

interface AuditLogsProps {
  onNotify?: (
    type: 'success' | 'error' | 'warning' | 'info',
    title: string,
    message?: string,
  ) => void;
}

type LogsTab = 'interactions' | 'agentLogs';

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

function formatIsoSafe(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value);
  return !Number.isNaN(date.getTime()) ? date.toISOString() : '';
}

export function AuditLogs({ onNotify }: AuditLogsProps) {
  const [activeTab, setActiveTab] = useState<LogsTab>('interactions');
  const [interactions, setInteractions] = useState<LLMInteraction[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | InteractionStatus>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | ComplianceLevel>('all');
  const searchId = useId();
  const statusId = useId();
  const severityId = useId();
  const interactionsTabId = useId();
  const logsTabId = useId();
  const panelId = useId();
  const interactionsTabRef = useRef<HTMLButtonElement>(null);
  const logsTabRef = useRef<HTMLButtonElement>(null);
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
      const [nextInteractions, nextLogs] = await Promise.all([
        apiService.getInteractions(),
        apiService.getAuditLogs(),
      ]);
      if (!mountedRef.current) return;
      setInteractions(nextInteractions);
      setAuditLogs(nextLogs);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      const message =
        err instanceof Error ? err.message : 'Unable to fetch audit logs.';
      setError(message);
      onNotify?.('error', 'Failed to load audit logs', message);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredInteractions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return interactions.filter((item) => {
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      if (severityFilter !== 'all' && item.severity !== severityFilter) return false;
      if (!query) return true;
      return (
        item.id.toLowerCase().includes(query) ||
        item.input.toLowerCase().includes(query) ||
        item.output.toLowerCase().includes(query) ||
        item.violations.some((v) => v.type.toLowerCase().includes(query))
      );
    });
  }, [interactions, search, statusFilter, severityFilter]);

  const filteredLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    return auditLogs.filter((entry) => {
      if (!query) return true;
      return (
        entry.id.toLowerCase().includes(query) ||
        entry.agentName.toLowerCase().includes(query) ||
        String(entry.action).toLowerCase().includes(query) ||
        entry.details.toLowerCase().includes(query) ||
        entry.interactionId.toLowerCase().includes(query)
      );
    });
  }, [auditLogs, search]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      const nextTab: LogsTab =
        event.key === 'Home'
          ? 'interactions'
          : event.key === 'End'
            ? 'agentLogs'
            : activeTab === 'interactions'
              ? 'agentLogs'
              : 'interactions';
      setActiveTab(nextTab);
      (nextTab === 'interactions' ? interactionsTabRef : logsTabRef).current?.focus();
    }
  };

  const handleExportCsv = () => {
    const timestamp = format(new Date(), 'yyyy-MM-dd');
    if (activeTab === 'interactions') {
      const rows = filteredInteractions.map((item) => ({
        id: item.id,
        timestamp: formatIsoSafe(item.timestamp),
        status: item.status,
        severity: item.severity,
        violations: item.violations.map((v) => v.type).join('; '),
        llmSource: item.llmSource ?? '',
        input: item.input,
        output: item.output,
      }));
      const ok = downloadCsv(rows, `aegis-interactions-${timestamp}.csv`);
      if (ok) {
        onNotify?.('success', 'CSV exported', `Saved ${rows.length} interactions.`);
      } else {
        onNotify?.('warning', 'Nothing to export', 'No matching interactions.');
      }
      return;
    }

    const rows = filteredLogs.map((entry) => ({
      id: entry.id,
      timestamp: formatIsoSafe(entry.timestamp),
      agentName: entry.agentName,
      action: entry.action,
      violationType: entry.violationType ?? '',
      severity: entry.severity ?? '',
      interactionId: entry.interactionId,
      details: entry.details,
    }));
    const ok = downloadCsv(rows, `aegis-agent-logs-${timestamp}.csv`);
    if (ok) {
      onNotify?.('success', 'CSV exported', `Saved ${rows.length} log entries.`);
    } else {
      onNotify?.('warning', 'Nothing to export', 'No matching agent logs.');
    }
  };

  const handleExportJson = () => {
    const timestamp = format(new Date(), 'yyyy-MM-dd');
    if (activeTab === 'interactions') {
      if (filteredInteractions.length === 0) {
        onNotify?.('warning', 'Nothing to export', 'No matching interactions.');
        return;
      }
      downloadJson(filteredInteractions, `aegis-interactions-${timestamp}.json`);
      onNotify?.(
        'success',
        'JSON exported',
        `Saved ${filteredInteractions.length} interactions.`,
      );
      return;
    }

    if (filteredLogs.length === 0) {
      onNotify?.('warning', 'Nothing to export', 'No matching agent logs.');
      return;
    }
    downloadJson(filteredLogs, `aegis-agent-logs-${timestamp}.json`);
    onNotify?.(
      'success',
      'JSON exported',
      `Saved ${filteredLogs.length} log entries.`,
    );
  };

  const resultCount =
    activeTab === 'interactions' ? filteredInteractions.length : filteredLogs.length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-slate-100">
            Audit Logs
          </h1>
          <p className="mt-1 text-pretty text-sm text-slate-400">
            Search, filter, and export complete interaction records and agent decisions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aegis-border bg-aegis-surface px-3.5 py-2 text-xs font-medium text-slate-200 transition-[background-color,border-color,transform] duration-150 hover:border-slate-600 hover:bg-aegis-elevated active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white transition-[background-color,transform] duration-150 hover:bg-indigo-500 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
          >
            <FileJson className="h-4 w-4" aria-hidden="true" />
            <span>Export JSON</span>
          </button>
        </div>
      </header>

      <div className="flex flex-col gap-4 rounded-2xl border border-aegis-border bg-aegis-surface p-4">
        <div
          role="tablist"
          aria-label="Audit log views"
          onKeyDown={handleTabKeyDown}
          className="inline-flex w-fit rounded-xl border border-aegis-border bg-aegis-canvas p-1"
        >
          <button
            ref={interactionsTabRef}
            id={interactionsTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === 'interactions'}
            aria-controls={panelId}
            tabIndex={activeTab === 'interactions' ? 0 : -1}
            onClick={() => setActiveTab('interactions')}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING} ${
              activeTab === 'interactions'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Interactions ({filteredInteractions.length})
          </button>
          <button
            ref={logsTabRef}
            id={logsTabId}
            type="button"
            role="tab"
            aria-selected={activeTab === 'agentLogs'}
            aria-controls={panelId}
            tabIndex={activeTab === 'agentLogs' ? 0 : -1}
            onClick={() => setActiveTab('agentLogs')}
            className={`min-h-[36px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.98] focus-visible:ring-offset-2 focus-visible:ring-offset-aegis-canvas motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING} ${
              activeTab === 'agentLogs'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            Agent Logs ({filteredLogs.length})
          </button>
        </div>

        <div className="grid gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <label htmlFor={searchId} className="sr-only">
              Search audit logs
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
              placeholder={
                activeTab === 'interactions'
                  ? 'Search prompts, responses, IDs, or violations...'
                  : 'Search agents, actions, details, or IDs...'
              }
              className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas py-2 pl-9 pr-3 text-sm text-slate-100 placeholder-slate-400 ${FOCUS_RING}`}
            />
          </div>

          {activeTab === 'interactions' && (
            <>
              <div>
                <label htmlFor={statusId} className="sr-only">
                  Filter by status
                </label>
                <select
                  id={statusId}
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as 'all' | InteractionStatus)
                  }
                  className={`w-full rounded-xl border border-slate-500 bg-aegis-canvas px-3 py-2 text-sm text-slate-100 ${FOCUS_RING}`}
                >
                  <option value="all">All Statuses</option>
                  <option value="approved">Approved</option>
                  <option value="pending">Pending</option>
                  <option value="blocked">Blocked</option>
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
            </>
          )}
        </div>

        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          Showing {resultCount} matching{' '}
          {activeTab === 'interactions' ? 'interactions' : 'agent log entries'}.
        </p>
      </div>

      <div
        id={panelId}
        role="tabpanel"
        aria-labelledby={
          activeTab === 'interactions' ? interactionsTabId : logsTabId
        }
      >
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <LoadingSpinner size="lg" label="Loading audit records..." />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadData()}
              className={`min-h-[32px] rounded-lg border border-rose-400/40 bg-rose-500/20 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-500/30 ${FOCUS_RING}`}
            >
              Retry
            </button>
          </div>
        ) : activeTab === 'interactions' ? (
          filteredInteractions.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No matching interactions"
              description="Adjust your search query or filters to see interaction records."
              headingLevel="h2"
            />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-aegis-border bg-aegis-surface">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-aegis-border bg-aegis-elevated/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <tr>
                    <th scope="col" className="px-4 py-3">ID</th>
                    <th scope="col" className="px-4 py-3">Timestamp</th>
                    <th scope="col" className="px-4 py-3">Prompt</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3">Severity</th>
                    <th scope="col" className="px-4 py-3 text-right">Violations</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-aegis-border">
                  {filteredInteractions.map((item) => {
                    const date =
                      item.timestamp instanceof Date
                        ? item.timestamp
                        : new Date(item.timestamp);
                    return (
                      <tr key={item.id} className="transition-colors hover:bg-white/[0.02]">
                        <td
                          className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-300"
                          title={`#${item.id}`}
                        >
                          #{formatInteractionId(item.id)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400 tabular-nums">
                          {!Number.isNaN(date.getTime())
                            ? format(date, 'MMM d, HH:mm:ss')
                            : '—'}
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 text-slate-200">
                          {item.input}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <SafetyBadge status={item.status} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <SafetyBadge level={item.severity} />
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-300">
                          {item.violations.length}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        ) : filteredLogs.length === 0 ? (
          <EmptyState
            icon={Download}
            title="No matching agent logs"
            description="Adjust your search query to inspect agent action records."
            headingLevel="h2"
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-aegis-border bg-aegis-surface">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-aegis-border bg-aegis-elevated/60 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <tr>
                  <th scope="col" className="px-4 py-3">Timestamp</th>
                  <th scope="col" className="px-4 py-3">Agent / Action</th>
                  <th scope="col" className="px-4 py-3">Interaction</th>
                  <th scope="col" className="px-4 py-3">Details</th>
                  <th scope="col" className="px-4 py-3 text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-aegis-border">
                {filteredLogs.map((entry) => {
                  const date =
                    entry.timestamp instanceof Date
                      ? entry.timestamp
                      : new Date(entry.timestamp);
                  return (
                    <tr key={entry.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400 tabular-nums">
                        {!Number.isNaN(date.getTime())
                          ? format(date, 'MMM d, HH:mm:ss')
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <AgentBadge agentName={entry.agentName} action={entry.action} />
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-400"
                        title={`#${entry.interactionId}`}
                      >
                        #{formatInteractionId(entry.interactionId)}
                      </td>
                      <td className="max-w-md break-words px-4 py-3 text-xs text-slate-200">
                        {entry.details}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-mono text-xs tabular-nums text-slate-300">
                        {typeof entry.severity === 'number'
                          ? entry.severity.toFixed(1)
                          : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AuditLogs;
