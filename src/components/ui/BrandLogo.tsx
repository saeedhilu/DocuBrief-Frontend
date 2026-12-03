import React from 'react';
import clsx from 'clsx';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const iconSizes = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
};

const textSizes = {
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-2xl',
};

const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = false,
  className,
}) => {
  return (
    <div className={clsx('inline-flex items-center gap-2.5', className)}>
      <div
        className={clsx(
          'flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-sm shadow-indigo-500/25',
          iconSizes[size],
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none">
          <path
            d="M7 4.5C7 3.94772 7.44772 3.5 8 3.5H13.5858C13.851 3.5 14.1054 3.60536 14.2929 3.79289L17.7071 7.20711C17.8946 7.39464 18 7.649 18 7.91421V19.5C18 20.0523 17.5523 20.5 17 20.5H8C7.44772 20.5 7 20.0523 7 19.5V4.5Z"
            fill="currentColor"
            fillOpacity="0.95"
          />
          <path
            d="M9.75 11H15.25"
            stroke="#4F46E5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M9.75 14H15.25"
            stroke="#4F46E5"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M9.75 17H13"
            stroke="#10B981"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={clsx(
            'font-bold tracking-tight text-slate-900 dark:text-white',
            textSizes[size],
          )}
        >
          Docu<span className="text-indigo-600 dark:text-indigo-400">Brief</span>
        </span>
        {showTagline && (
          <span className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            AI PDF Summarization
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
