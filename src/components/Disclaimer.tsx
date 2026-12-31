import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

const Disclaimer: React.FC = () => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-b border-indigo-500/25 bg-indigo-950/60 px-4 py-2 text-xs text-indigo-100/90 sm:px-6">
      <div className="flex min-w-0 items-center gap-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
        <p className="min-w-0 leading-relaxed">
          <strong className="font-semibold text-indigo-100">Aegis Demo Mode:</strong>{' '}
          When no external LLM endpoint key is set in{' '}
          <code className="rounded bg-black/30 px-1 py-0.5 font-mono text-[11px] text-indigo-200">
            .env
          </code>
          , responses run in deterministic local fallback mode with full multi-agent policy inspection.
        </p>
      </div>
      <button
        type="button"
        onClick={() => setVisible(false)}
        aria-label="Dismiss notice"
        className="flex min-h-[32px] min-w-[32px] shrink-0 items-center justify-center rounded-md text-indigo-200/80 transition-[background-color,color,transform] duration-150 hover:bg-indigo-900/60 hover:text-white active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent motion-reduce:transition-none motion-reduce:active:scale-100"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
};

export default Disclaimer;
