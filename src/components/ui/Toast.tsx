"use client";

import React from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import styles from "./Toast.module.css";

/**
 * Toast.
 *
 * There is no toast system today -- announcements are 46 scattered
 * role="status" and aria-live regions, each one a div that happens to be in
 * the right place.
 *
 * The API follows shadcn's imperative `toast()` over Radix's declarative
 * <Toast> element, for the reason shadcn moved that way: the caller is
 * usually an event handler, not a render, and threading open-state back up
 * to a component that renders a toast is the awkward part of the Radix
 * version. The queue and the viewport here are what Radix's provider and
 * viewport do; swapping to the primitive later would keep this signature.
 *
 * Announcement is the part worth getting right. Two live regions exist,
 * permanently mounted and empty, because a region inserted at the same time
 * as its text is frequently not announced at all -- the region has to be in
 * the tree first for the change to register. Errors go to the assertive one
 * and interrupt; everything else waits.
 */
export type ToastTone = "info" | "success" | "warning" | "error";

export interface ToastOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  tone?: ToastTone;
  /** Milliseconds. `null` keeps it until dismissed. */
  duration?: number | null;
  /** One action, rendered as a button. */
  action?: { label: string; onClick: () => void };
}

interface ToastRecord extends ToastOptions {
  id: string;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => string;
  dismiss: (id: string) => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used inside <ToastProvider>");
  }
  return ctx;
}

const DEFAULT_DURATION = 5000;
/** Beyond this the stack covers the content it is reporting on. */
const MAX_VISIBLE = 3;

const TONE_ICON: Record<ToastTone, React.ComponentType<{ "aria-hidden"?: boolean }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
};

export interface ToastProviderProps {
  children: React.ReactNode;
  placement?: "top-right" | "top-center" | "bottom-right" | "bottom-center";
}

export function ToastProvider({
  children,
  placement = "bottom-right",
}: ToastProviderProps) {
  const [toasts, setToasts] = React.useState<ToastRecord[]>([]);
  const [mounted, setMounted] = React.useState(false);
  const timers = React.useRef(new Map<string, ReturnType<typeof setTimeout>>());

  // createPortal needs a document, so nothing renders until after hydration.
  React.useEffect(() => setMounted(true), []);

  const dismiss = React.useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const schedule = React.useCallback(
    (id: string, duration: number) => {
      const timer = setTimeout(() => dismiss(id), duration);
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  const toast = React.useCallback(
    (options: ToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const duration =
        options.duration === undefined ? DEFAULT_DURATION : options.duration;

      setToasts((current) => [...current, { ...options, id }].slice(-MAX_VISIBLE));
      if (duration !== null) schedule(id, duration);
      return id;
    },
    [schedule],
  );

  /* Pause while the pointer is over the stack or focus is inside it. A toast
     that expires mid-sentence is worse than no toast, and the action button
     is unusable if the thing moves out from under the cursor. Restarting the
     full duration on leave is deliberately generous -- tracking the elapsed
     remainder buys precision nobody can perceive. */
  const pause = React.useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current.clear();
  }, []);

  const resume = React.useCallback(() => {
    setToasts((current) => {
      current.forEach((t) => {
        const duration = t.duration === undefined ? DEFAULT_DURATION : t.duration;
        if (duration !== null && !timers.current.has(t.id)) schedule(t.id, duration);
      });
      return current;
    });
  }, [schedule]);

  // Timers outlive the component otherwise, and fire setState on an
  // unmounted tree during a route change.
  React.useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach(clearTimeout);
      pending.clear();
    };
  }, []);

  const value = React.useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  const polite = toasts.filter((t) => t.tone !== "error");
  const assertive = toasts.filter((t) => t.tone === "error");

  return (
    <ToastContext.Provider value={value}>
      {children}
      {mounted &&
        createPortal(
          <>
            {/* Mounted empty and always present -- see the note above. */}
            <div className={styles.srOnly} role="status" aria-live="polite">
              {polite.map((t) => (
                <div key={t.id}>{textOf(t)}</div>
              ))}
            </div>
            <div className={styles.srOnly} role="alert" aria-live="assertive">
              {assertive.map((t) => (
                <div key={t.id}>{textOf(t)}</div>
              ))}
            </div>

            <ol
              className={styles.viewport}
              data-placement={placement}
              onMouseEnter={pause}
              onMouseLeave={resume}
              onFocusCapture={pause}
              onBlurCapture={resume}
            >
              {toasts.map((t) => (
                <ToastItem key={t.id} toast={t} onDismiss={dismiss} />
              ))}
            </ol>
          </>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

/** The live regions carry text only -- a duplicated node would be read twice. */
function textOf(t: ToastRecord): string {
  const title = typeof t.title === "string" ? t.title : "";
  const description = typeof t.description === "string" ? t.description : "";
  return [title, description].filter(Boolean).join(". ");
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastRecord;
  onDismiss: (id: string) => void;
}) {
  const tone = toast.tone ?? "info";
  const Icon = TONE_ICON[tone];

  return (
    <li className={styles.toast} data-tone={tone}>
      <span className={styles.icon} aria-hidden="true">
        <Icon aria-hidden />
      </span>
      <div className={styles.body}>
        <p className={styles.title}>{toast.title}</p>
        {toast.description && (
          <p className={styles.description}>{toast.description}</p>
        )}
        {toast.action && (
          <button
            type="button"
            className={styles.action}
            onClick={() => {
              toast.action?.onClick();
              onDismiss(toast.id);
            }}
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button
        type="button"
        className={styles.close}
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
      >
        <X aria-hidden="true" />
      </button>
    </li>
  );
}
