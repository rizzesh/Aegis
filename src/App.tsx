import {
  Component,
  type ErrorInfo,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { MotionConfig } from 'framer-motion';
import Disclaimer from './components/Disclaimer';
import Sidebar from './components/Sidebar';
import { ToastContainer } from './components/Toast';
import { useToast, type ToastType } from './hooks/useToast';
import { Agents } from './pages/Agents';
import { AuditLogs } from './pages/AuditLogs';
import { Dashboard } from './pages/Dashboard';
import { LiveMonitor } from './pages/LiveMonitor';
import { Settings } from './pages/Settings';
import { Violations } from './pages/Violations';

type RouteTab =
  | 'dashboard'
  | 'monitor'
  | 'logs'
  | 'violations'
  | 'agents'
  | 'settings';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class PageErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Aegis page render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-100"
        >
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="mt-1 text-sm text-rose-200">{this.state.message}</p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, message: '' })}
            className="mt-4 min-h-[34px] rounded-lg border border-rose-400/40 bg-rose-500/20 px-3.5 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-500/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent"
          >
            Try again
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  const [activeTab, setActiveTab] = useState<RouteTab>('dashboard');
  const { toasts, addToast, removeToast } = useToast();
  const mainRef = useRef<HTMLElement>(null);
  const didMountRef = useRef(false);

  const handleTabChange = useCallback((tab: string) => {
    switch (tab) {
      case 'dashboard':
      case 'monitor':
      case 'logs':
      case 'violations':
      case 'agents':
      case 'settings':
        setActiveTab(tab);
        break;
      default:
        setActiveTab('dashboard');
    }
  }, []);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    mainRef.current?.focus();
  }, [activeTab]);

  const handleNotify = useCallback(
    (type: ToastType, title: string, message?: string) => {
      addToast(type, title, message);
    },
    [addToast],
  );

  const renderPage = () => {
    switch (activeTab) {
      case 'monitor':
        return <LiveMonitor onNotify={handleNotify} />;
      case 'logs':
        return <AuditLogs onNotify={handleNotify} />;
      case 'violations':
        return <Violations onNotify={handleNotify} />;
      case 'agents':
        return <Agents onNotify={handleNotify} />;
      case 'settings':
        return <Settings onNotify={handleNotify} />;
      case 'dashboard':
      default:
        return <Dashboard onNavigate={handleTabChange} />;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen bg-aegis-canvas text-slate-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-indigo-300"
        >
          Skip to main content
        </a>

        <Sidebar activeTab={activeTab} onTabChange={handleTabChange} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Disclaimer />
          <main
            ref={mainRef}
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-7xl flex-1 p-6 outline-none lg:p-8"
          >
            <PageErrorBoundary key={activeTab}>{renderPage()}</PageErrorBoundary>
          </main>
        </div>

        <ToastContainer toasts={toasts} onClose={removeToast} />
      </div>
    </MotionConfig>
  );
}

export default App;
