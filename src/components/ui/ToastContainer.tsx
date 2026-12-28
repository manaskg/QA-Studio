import { Check, AlertCircle, Info, X } from 'lucide-react';
import type { ToastMessage } from '../../types/qa';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'error'
            ? AlertCircle
            : toast.variant === 'info'
              ? Info
              : Check;

        const accentClass =
          toast.variant === 'error'
            ? 'text-red-600 dark:text-red-400'
            : toast.variant === 'info'
              ? 'text-neutral-600 dark:text-neutral-300'
              : 'text-emerald-600 dark:text-emerald-400';

        return (
          <div
            key={toast.id}
            className="anim-toast pointer-events-auto flex items-center gap-2.5 rounded-lg border border-neutral-200 bg-white px-3 py-2 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
          >
            <Icon className={`h-3.5 w-3.5 shrink-0 ${accentClass}`} />
            <span className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
              {toast.title}
            </span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="ml-1 rounded p-0.5 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
              aria-label="Dismiss"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
