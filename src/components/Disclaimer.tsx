import React, { useState } from 'react';
import { Info, X } from 'lucide-react';

const Disclaimer: React.FC = () => {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;

  return (
    <div className="bg-indigo-950/60 border-b border-indigo-500/25 px-4 py-2 text-xs text-indigo-100/90 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <Info className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
        <span>
          <strong>Aegis Demo Mode:</strong> When no external LLM endpoint key is set in{' '}
          <code className="px-1 py-0.5 rounded bg-black/30 text-cyan-200 font-mono text-[11px]">
            .env
          </code>
          , responses run in deterministic local fallback mode with full multi-agent policy inspection.
        </span>
      </div>
      <button
        onClick={() => setVisible(false)}
        aria-label="Dismiss notice"
        className="text-indigo-200/70 hover:text-white transition-colors"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};

export default Disclaimer;
