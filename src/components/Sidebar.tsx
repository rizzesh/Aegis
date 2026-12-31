import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Cpu,
  FileText,
  Menu,
  Settings,
  Shield,
  X,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const MENU_ITEMS = [
  { id: 'dashboard', icon: BarChart3, label: 'Dashboard' },
  { id: 'monitor', icon: Activity, label: 'Live Monitor' },
  { id: 'logs', icon: FileText, label: 'Audit Logs' },
  { id: 'violations', icon: AlertTriangle, label: 'Violations' },
  { id: 'agents', icon: Cpu, label: 'Agents' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

const FOCUS_RING =
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent';

function BrandHeader() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-aegis-border bg-aegis-elevated">
        <Shield className="h-5 w-5 text-indigo-400" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="text-base font-semibold leading-tight tracking-tight text-slate-100">
          Aegis
        </p>
        <p className="text-xs font-medium text-slate-400">AI Governance</p>
      </div>
    </div>
  );
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerId = useId();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    if (drawerOpen) {
      wasOpenRef.current = true;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      closeButtonRef.current?.focus();

      const desktopQuery = window.matchMedia('(min-width: 1024px)');
      const onMediaChange = (event: MediaQueryListEvent) => {
        if (event.matches) setDrawerOpen(false);
      };

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setDrawerOpen(false);
          return;
        }
        if (event.key === 'Tab' && drawerRef.current) {
          const focusable = Array.from(
            drawerRef.current.querySelectorAll<HTMLElement>(
              'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
            ),
          );
          if (focusable.length === 0) return;
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          const active = document.activeElement;
          if (!drawerRef.current.contains(active)) {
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
      desktopQuery.addEventListener('change', onMediaChange);
      return () => {
        document.body.style.overflow = previousOverflow;
        window.removeEventListener('keydown', onKeyDown);
        desktopQuery.removeEventListener('change', onMediaChange);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      if (!window.matchMedia('(min-width: 1024px)').matches) {
        menuButtonRef.current?.focus();
      }
    }
  }, [drawerOpen]);

  const handleSelect = (tab: string) => {
    onTabChange(tab);
    setDrawerOpen(false);
  };

  const renderNavItems = () => (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
      {MENU_ITEMS.map((item) => {
        const isActive = activeTab === item.id;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => handleSelect(item.id)}
            className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 lg:min-h-[40px] ${FOCUS_RING} ${
              isActive
                ? 'border-indigo-500/35 bg-indigo-500/15 text-indigo-200'
                : 'border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
            }`}
          >
            <item.icon
              className={`h-4 w-4 shrink-0 ${isActive ? 'text-indigo-300' : 'text-slate-500'}`}
              aria-hidden="true"
            />
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );

  const renderStatusFooter = () => (
    <div className="border-t border-aegis-border p-4">
      <div className="rounded-xl border border-aegis-border bg-aegis-surface p-3.5">
        <div className="mb-1 flex items-center gap-2">
          <span
            className="inline-flex h-2 w-2 shrink-0 rounded-full bg-emerald-400"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-slate-200">
            Guardrails Active
          </span>
        </div>
        <p className="text-xs text-slate-400">Multi-agent pipeline ready</p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-aegis-border bg-aegis-sidebar px-4 py-3 lg:hidden">
        <BrandHeader />
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={drawerOpen}
          aria-controls={drawerId}
          aria-label="Open navigation menu"
          onClick={() => setDrawerOpen(true)}
          className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-aegis-border bg-aegis-surface text-slate-200 transition-[background-color,border-color,transform] duration-150 hover:border-slate-600 hover:bg-aegis-elevated active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          id={drawerId}
        >
          <div
            className="aegis-backdrop-enter fixed inset-0 bg-black/65"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={drawerRef}
            className="aegis-drawer-enter relative z-50 flex h-full w-64 max-w-[82vw] flex-col border-r border-aegis-border bg-aegis-sidebar shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-aegis-border px-4 py-3.5">
              <BrandHeader />
              <button
                ref={closeButtonRef}
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setDrawerOpen(false)}
                className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-aegis-border text-slate-300 transition-[background-color,color,transform] duration-150 hover:bg-aegis-elevated hover:text-slate-100 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 ${FOCUS_RING}`}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderNavItems()}
            {renderStatusFooter()}
          </div>
        </div>
      )}

      {/* Persistent desktop sidebar */}
      <aside className="hidden border-r border-aegis-border bg-aegis-sidebar lg:flex lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="border-b border-aegis-border px-6 py-5">
          <BrandHeader />
        </div>
        {renderNavItems()}
        {renderStatusFooter()}
      </aside>
    </>
  );
};

export default Sidebar;
