import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import type { Toast, ToastType } from '../hooks/useToast';

interface ToastContainerProps {
  toasts: Toast[];
  onClose: (id: string) => void;
}

const TOAST_STYLES: Record<
  ToastType,
  { icon: LucideIcon; border: string; iconColor: string; bg: string }
> = {
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-500/30',
    iconColor: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
  },
  error: {
    icon: XCircle,
    border: 'border-rose-500/30',
    iconColor: 'text-rose-400',
    bg: 'bg-rose-500/10',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/30',
    iconColor: 'text-amber-400',
    bg: 'bg-amber-500/10',
  },
  info: {
    icon: Info,
    border: 'border-cyan-500/30',
    iconColor: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
  },
};

export function ToastContainer({ toasts, onClose }: ToastContainerProps) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const style = TOAST_STYLES[toast.type];
            const Icon = style.icon;

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: 12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: 8,
                  scale: 0.96,
                  transition: { duration: 0.16, ease: [0.23, 1, 0.32, 1] },
                }}
                transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                role={toast.type === 'error' ? 'alert' : 'status'}
                aria-atomic="true"
                className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${style.border} bg-aegis-surface/95 p-3.5 shadow-xl backdrop-blur-md`}
              >
                <div className={`mt-0.5 shrink-0 rounded-lg p-1.5 ${style.bg}`}>
                  <Icon
                    className={`h-4 w-4 ${style.iconColor}`}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-100">
                    {toast.title}
                  </p>
                  {toast.message && (
                    <p className="mt-0.5 text-pretty text-xs leading-relaxed text-slate-400">
                      {toast.message}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onClose(toast.id)}
                  aria-label="Dismiss notification"
                  className="flex min-h-[28px] min-w-[28px] items-center justify-center rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-transparent focus-visible:ring-2 focus-visible:ring-aegis-accent"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
