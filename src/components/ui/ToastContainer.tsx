import React from 'react';
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import clsx from 'clsx';
import { ToastType, useToastContext } from '../../context/ToastContext';

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircleIcon className="h-5 w-5 text-emerald-500" />,
  error: <ExclamationCircleIcon className="h-5 w-5 text-rose-500" />,
  warning: <ExclamationTriangleIcon className="h-5 w-5 text-amber-500" />,
  info: <InformationCircleIcon className="h-5 w-5 text-indigo-500" />,
};

const borderColors: Record<ToastType, string> = {
  success: 'border-emerald-200 dark:border-emerald-800',
  error: 'border-rose-200 dark:border-rose-800',
  warning: 'border-amber-200 dark:border-amber-800',
  info: 'border-indigo-200 dark:border-indigo-800',
};

const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToastContext();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className={clsx(
            'pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg dark:bg-slate-900',
            borderColors[toast.type],
          )}
        >
          <div className="mt-0.5 shrink-0">{icons[toast.type]}</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              {toast.title}
            </p>
            {toast.message && (
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                {toast.message}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="shrink-0 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
