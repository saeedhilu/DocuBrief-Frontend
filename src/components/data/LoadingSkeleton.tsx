import React from 'react';
import clsx from 'clsx';

interface LoadingSkeletonProps {
  variant?: 'cards' | 'table' | 'summary';
  rows?: number;
  className?: string;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  variant = 'table',
  rows = 4,
  className,
}) => {
  if (variant === 'cards') {
    return (
      <div
        className={clsx('grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4', className)}
        aria-label="Loading statistics"
      >
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="h-3.5 w-24 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="mt-3 h-3 w-32 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'summary') {
    return (
      <div
        className={clsx('grid grid-cols-1 gap-6 lg:grid-cols-2', className)}
        aria-label="Loading summary"
      >
        <div className="h-[460px] animate-pulse rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-5 w-48 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mt-6 h-80 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
        </div>
        <div className="animate-pulse space-y-4 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="h-5 w-40 rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-4 w-5/6 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-4 w-4/6 rounded bg-slate-100 dark:bg-slate-800/70" />
          <div className="pt-4 space-y-3">
            <div className="h-4 w-36 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-20 w-full rounded-lg bg-slate-100 dark:bg-slate-800/70" />
            <div className="h-20 w-full rounded-lg bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={clsx(
        'animate-pulse divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
      aria-label="Loading documents"
    >
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="flex items-center justify-between gap-4 p-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-4 w-48 rounded bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-28 rounded bg-slate-100 dark:bg-slate-800/70" />
            </div>
          </div>
          <div className="hidden h-6 w-24 rounded-full bg-slate-200 sm:block dark:bg-slate-800" />
          <div className="h-8 w-20 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
};

export default LoadingSkeleton;
