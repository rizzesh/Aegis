import { useCallback, useEffect, useRef, useState } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

const DEFAULT_DURATION_MS = 4500;
const MAX_TIMEOUT_MS = 2_147_483_647;

function createToastId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `toast-${crypto.randomUUID()}`;
  }
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const removeToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (
      type: ToastType,
      title: string,
      message?: string,
      duration = DEFAULT_DURATION_MS,
    ) => {
      const id = createToastId();
      const toast: Toast = { id, type, title, message, duration };

      setToasts((prev) => [...prev, toast]);

      if (
        Number.isFinite(duration) &&
        duration > 0 &&
        duration <= MAX_TIMEOUT_MS
      ) {
        const timer = window.setTimeout(() => {
          removeToast(id);
        }, duration);
        timersRef.current.set(id, timer);
      }

      return id;
    },
    [removeToast],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const success = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast('success', title, message, duration),
    [addToast],
  );

  const error = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast('error', title, message, duration),
    [addToast],
  );

  const warning = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast('warning', title, message, duration),
    [addToast],
  );

  const info = useCallback(
    (title: string, message?: string, duration?: number) =>
      addToast('info', title, message, duration),
    [addToast],
  );

  return { toasts, addToast, removeToast, success, error, warning, info };
}
