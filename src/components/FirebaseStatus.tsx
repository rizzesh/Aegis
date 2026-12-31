import { CheckCircle2, Database } from 'lucide-react';

interface FirebaseStatusProps {
  compact?: boolean;
  connected?: boolean;
  projectId?: string;
  className?: string;
}

function readEnv(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function FirebaseStatus({
  compact = false,
  connected,
  projectId,
  className = '',
}: FirebaseStatusProps) {
  const envKey = readEnv(import.meta.env.VITE_FIREBASE_API_KEY);
  const envProject = readEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID);
  const isConnected = connected ?? Boolean(envKey && envProject);
  const activeProject = projectId?.trim() || envProject;

  const classes = isConnected
    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
    : 'border-slate-700 bg-aegis-surface text-slate-300';
  const Icon = isConnected ? CheckCircle2 : Database;
  const badge = isConnected ? 'Cloud' : 'In-Memory';
  const detail = isConnected
    ? activeProject
      ? `Syncing interactions, logs, and settings to project "${activeProject}".`
      : 'Syncing interactions, logs, and settings to your configured Firestore project.'
    : 'No Firebase config detected. Running on the seeded in-memory store with full session CRUD.';

  if (compact) {
    return (
      <span
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${classes} ${className}`}
        title={detail}
      >
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Firebase: {badge}</span>
        <span className="sr-only"> — {detail}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-start gap-3 rounded-xl border p-3.5 ${classes} ${className}`}
    >
      <Icon
        className={`mt-0.5 h-4 w-4 shrink-0 ${isConnected ? 'text-emerald-400' : 'text-slate-400'}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-slate-100">
            {isConnected ? 'Firestore Persistence Connected' : 'Local In-Memory Store'}
          </p>
          <span className="rounded-full bg-black/25 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
            {badge}
          </span>
        </div>
        <p className="mt-0.5 text-pretty text-xs leading-relaxed text-slate-300/90">
          {detail}
        </p>
      </div>
    </div>
  );
}
