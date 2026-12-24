"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";

type ToastVariant = "success" | "error" | "info";

type Toast = {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  toast: (toast: Omit<Toast, "id">) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const variantClasses: Record<ToastVariant, string> = {
  success:
    "border-emerald-200 border-l-emerald-500 bg-white text-slate-950 dark:border-emerald-900/70 dark:border-l-emerald-400 dark:bg-slate-900 dark:text-slate-50",
  error:
    "border-red-200 border-l-red-500 bg-white text-slate-950 dark:border-red-900/70 dark:border-l-red-400 dark:bg-slate-900 dark:text-slate-50",
  info:
    "border-sky-200 border-l-sky-500 bg-white text-slate-950 dark:border-sky-900/70 dark:border-l-sky-400 dark:bg-slate-900 dark:text-slate-50",
};

const iconClasses: Record<ToastVariant, string> = {
  success: "text-emerald-600 dark:text-emerald-400",
  error: "text-red-600 dark:text-red-400",
  info: "text-sky-600 dark:text-sky-400",
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const toast = useCallback(
    (nextToast: Omit<Toast, "id">) => {
      const id = crypto.randomUUID();
      setToasts((current) => {
        const filtered = current.filter(
          (item) =>
            !(
              item.variant === nextToast.variant &&
              item.title === nextToast.title &&
              item.description === nextToast.description
            ),
        );
        return [...filtered, { ...nextToast, id }].slice(-4);
      });
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed right-4 top-4 z-50 grid w-[calc(100vw-2rem)] max-w-sm gap-3"
      >
        {toasts.map((item) => {
          const Icon = icons[item.variant];
          const isError = item.variant === "error";

          return (
            <div
              key={item.id}
              role={isError ? "alert" : "status"}
              aria-live={isError ? "assertive" : "polite"}
              className={`toast-enter pointer-events-auto rounded-xl border border-l-4 p-4 shadow-xl shadow-slate-950/10 backdrop-blur-md dark:shadow-slate-950/40 ${variantClasses[item.variant]}`}
            >
              <div className="flex items-start gap-3">
                <Icon
                  className={`mt-0.5 h-5 w-5 shrink-0 ${iconClasses[item.variant]}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{item.title}</p>
                  {item.description ? (
                    <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  ) : null}
                </div>
                <Button
                  aria-label="Dismiss notification"
                  className="h-7 w-7 shrink-0 rounded-lg p-0 text-slate-400 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  size="sm"
                  type="button"
                  variant="ghost"
                  onClick={() => dismiss(item.id)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within ToastProvider");
  }

  return context;
}
